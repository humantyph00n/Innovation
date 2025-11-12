
# Non-Blocking Architecture Solution for Innovation Game Engine

## Problem Statement
The current [`GameState.RunUntilInput()`](src/models/GameState.ts:250) method uses a blocking while loop that freezes the Node.js event loop, making the server unresponsive to other requests.

## Solution Overview
Replace the blocking architecture with an event-driven, Promise-based system that:
- Uses async/await for all game operations
- Handles player input through Promises that resolve when input is received
- Maintains game state without blocking the event loop
- Supports concurrent operations and multiple games

## Core Architecture Components

### 1. AsyncTimingEngine
The heart of the non-blocking system. Manages game flow asynchronously.

```typescript
// src/models/AsyncTimingEngine.ts
import { EventEmitter } from 'events';
import { GameStatus } from '../types/enums';

interface PendingInput {
    id: string;
    playerId: number;
    resolve: (value: any) => void;
    reject: (error: any) => void;
    timeout: NodeJS.Timeout;
}

export class AsyncTimingEngine extends EventEmitter {
    private pendingInputs = new Map<string, PendingInput>();
    private gameState: GameState;
    private isRunning = false;
    
    constructor(gameState: GameState) {
        super();
        this.gameState = gameState;
    }
    
    async start(): Promise<void> {
        if (this.isRunning) return;
        this.isRunning = true;
        
        try {
            await this.runGameLoop();
        } finally {
            this.isRunning = false;
        }
    }
    
    private async runGameLoop(): Promise<void> {
        while (this.gameState.getStatus() !== GameStatus.COMPLETED) {
            const state = await this.gameState.getCurrentState();
            
            if (state.requiresInput) {
                // Wait for player input without blocking
                const input = await this.waitForPlayerInput(state.inputRequest);
                await this.gameState.processInput(input);
            } else {
                // Execute game logic
                await this.gameState.executeNextAction();
            }
            
            // Yield to event loop to prevent blocking
            await this.yield();
        }
    }
    
    async waitForPlayerInput(request: any): Promise<any> {
        return new Promise((resolve, reject) => {
            const inputId = crypto.randomUUID();
            
            // Set timeout for player response
            const timeout = setTimeout(() => {
                this.pendingInputs.delete(inputId);
                reject(new Error(`Player ${request.playerId} timed out`));
            }, request.timeoutMs || 60000);
            
            // Store pending input
            this.pendingInputs.set(inputId, {
                id: inputId,
                playerId: request.playerId,
                resolve,
                reject,
                timeout
            });
            
            // Notify that input is needed
            this.emit('inputRequested', {
                inputId,
                playerId: request.playerId,
                type: request.type,
                options: request.options
            });
        });
    }
    
    resolveInput(inputId: string, value: any): boolean {
        const pending = this.pendingInputs.get(inputId);
        if (!pending) return false;
        
        clearTimeout(pending.timeout);
        this.pendingInputs.delete(inputId);
        pending.resolve(value);
        return true;
    }
    
    private async yield(): Promise<void> {
        return new Promise(resolve => setImmediate(resolve));
    }
}
```

### 2. AsyncGameState
Modified GameState that works with the async timing engine.

```typescript
// src/models/AsyncGameState.ts
export class AsyncGameState extends GameState {
    private timingEngine: AsyncTimingEngine;
    private actionQueue: ActionQueue;
    
    constructor(config: GameConfig
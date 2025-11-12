
# Complete Non-Blocking Architecture Solution for Innovation Game Engine

## Executive Summary

This document provides a complete solution for implementing a non-blocking, asynchronous game engine that handles player input without freezing the Node.js event loop. The solution replaces the blocking `RunUntilInput()` pattern with a Promise-based, event-driven architecture.

## Problem Analysis

Current blocking code in [`GameState.ts`](src/models/GameState.ts:250):
```typescript
private RunUntilInput() {
    do {
        while ( this.gsTimingEngine.GetWaitState() == null ) {
            this.gsTimingEngine.Update();  // BLOCKS THE THREAD!
        }
    } while ( this.gsTimingEngine.GetWaitState() == null )
}
```

**Issues:**
- Blocks Node.js event loop
- Prevents handling other requests
- Makes server unresponsive
- Incompatible with WebSocket connections

## Solution Architecture

### Core Design Principles

1. **Promise-Based Input Handling**: Player inputs return Promises that resolve when input is received
2. **Event-Driven Flow**: Game state changes trigger events, not loops
3. **Non-Blocking Execution**: All operations use async/await
4. **Concurrent Support**: Multiple games can run simultaneously
5. **Timeout Management**: Automatic handling of unresponsive players

### Implementation Components

## 1. AsyncTimingEngine

```typescript
// src/models/AsyncTimingEngine.ts
import { EventEmitter } from 'events';
import { GameStatus } from '../types/enums';

interface PendingInput {
    id: string;
    playerId: number;
    type: string;
    resolve: (value: any) => void;
    reject: (error: any) => void;
    timeout: NodeJS.Timeout;
    timestamp: number;
}

export class AsyncTimingEngine extends EventEmitter {
    private pendingInputs = new Map<string, PendingInput>();
    private gameState: GameState;
    private isRunning = false;
    private inputIdCounter = 0;
    
    constructor(gameState: GameState) {
        super();
        this.gameState = gameState;
    }
    
    /**
     * Start the non-blocking game loop
     */
    async start(): Promise<void> {
        if (this.isRunning) {
            throw new Error('Game already running');
        }
        
        this.isRunning = true;
        this.emit('gameStarted');
        
        try {
            await this.runGameLoop();
            this.emit('gameCompleted');
        } catch (error) {
            this.emit('gameError', error);
            throw error;
        } finally {
            this.isRunning = false;
            this.cleanup();
        }
    }
    
    /**
     * Main game loop - runs asynchronously without blocking
     */
    private async runGameLoop(): Promise<void> {
        while (this.gameState.getStatus() !== GameStatus.COMPLETED) {
            try {
                const nextState = this.gameState.getNextState();
                
                switch (nextState.type) {
                    case 'WAIT_INPUT':
                        const input = await this.waitForPlayerInput(nextState.request);
                        await this.gameState.processPlayerInput(input);
                        break;
                        
                    case 'EXECUTE_ACTION':
                        await this.gameState.executeAction(nextState.action);
                        break;
                        
                    case 'PROCESS_EFFECT':
                        await this.gameState.processEffect(nextState.effect);
                        break;
                }
                
                // Yield control to event loop
                await this.yield();
                
            } catch (error) {
                if (error.name === 'TimeoutError') {
                    await this.handleTimeout(error);
                } else {
                    throw error;
                }
            }
        }
    }
    
    /**
     * Wait for player input without blocking
     */
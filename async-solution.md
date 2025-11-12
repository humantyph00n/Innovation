
# Non-Blocking Async Solution for Innovation Game Engine

## Executive Summary

This solution transforms the blocking `RunUntilInput()` pattern into a fully asynchronous, event-driven architecture that:
- Never blocks the Node.js event loop
- Handles player input via Promises
- Supports concurrent player actions
- Includes timeout handling
- Integrates with WebSockets for real-time communication

## Key Components

### 1. AsyncTimingEngine
Replaces the blocking timing loop with an async event-driven engine.

```typescript
// src/models/AsyncTimingEngine.ts
import { EventEmitter } from 'events';
import { GameStatus } from '../types/enums';

export class AsyncTimingEngine extends EventEmitter {
    private pendingInputs = new Map<string, PendingInput>();
    private gameState: GameState;
    
    async runGameLoop(): Promise<void> {
        while (this.gameState.status !== GameStatus.COMPLETED) {
            const action = await this.getNextAction();
            
            if (action.requiresInput) {
                const input = await this.waitForPlayerInput(action);
                await this.processInput(input);
            } else {
                await this.executeAction(action);
            }
            
            // Yield to event loop
            await new Promise(resolve => setImmediate(resolve));
        }
    }
    
    async waitForPlayerInput(request: InputRequest): Promise<PlayerChoice> {
        return new Promise((resolve, reject) => {
            const inputId = this.generateInputId();
            const timeout = setTimeout(() => {
                this.pendingInputs.delete(inputId);
                reject(new Error('Player input timeout'));
            }, request.timeoutMs || 60000);
            
            this.pendingInputs.set(inputId, {
                resolve,
                reject,
                timeout
            });
            
            this.emit('inputRequested', { inputId, ...request });
        });
    }
    
    resolveInput(inputId: string, choice: PlayerChoice): void {
        const pending = this.pendingInputs.get(inputId);
        if (pending) {
            clearTimeout(pending.timeout);
            this.pendingInputs.delete(inputId);
            pending.resolve(choice);
        }
    }
}
```

### 2. InputQueue System
Manages concurrent player actions without race conditions.

```typescript
// src/models/InputQueue.ts
export class InputQueue {
    private queue: QueuedAction[] = [];
    private processing = false;
    
    async enqueue(action: PlayerAction): Promise<void> {
        this.queue.push({
            action,
            timestamp: Date.now(),
            id: crypto.randomUUID()
        });
        
        if (!this.processing) {
            await this.processQueue();
        }
    }
    
    private async processQueue(): Promise<void> {
        this.processing = true;
        
        while (this.queue.length > 0) {
            const item = this.queue.shift();
            await this.processAction(item);
            
            // Yield between actions
            await new Promise(resolve => setImmediate(resolve));
        }
        
        this.processing = false;
    }
}
```

### 3. WebSocket Integration
Enables real-time communication with clients.

```typescript
// src/server/WebSocketManager.ts
import { WebSocketServer } from 'ws';

export class WebSocketManager {
    private wss: WebSocketServer;
    private games = new Map<string, AsyncGameState>();
    private connections = new Map<string, WebSocket>();
    
    constructor(server: http.Server) {
        this.wss = new WebSocketServer({ server });
        this.setupHandlers();
    }
    
    private setupHandlers(): void {
        this.wss.on('connection', (ws, req) => {
            const playerId = this.authenticatePlayer(req);
            this.connections.set(playerId, ws);
            
            ws.on('
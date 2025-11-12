
# Non-Blocking Async Architecture for Innovation Game Engine

## Problem Analysis

The current implementation has a blocking `RunUntilInput()` method in [`GameState`](src/models/GameState.ts:250) that would freeze the Node.js event loop:

```typescript
private RunUntilInput() {
    do {
        while ( this.gsTimingEngine.GetWaitState() == null ) {
            this.gsTimingEngine.Update();
            // This blocks the thread!
        }
    } while ( this.gsTimingEngine.GetWaitState() == null )
}
```

This approach is incompatible with Node.js's single-threaded, event-driven architecture.

## Proposed Solution: Event-Driven Async Architecture

### 1. Core Concepts

- **Promise-based Player Input**: Each player decision returns a Promise that resolves when input is received
- **Event-Driven State Machine**: Game flow controlled by events rather than loops
- **Non-blocking Execution**: All game logic runs asynchronously
- **Input Queue System**: Handles concurrent player actions safely
- **WebSocket Communication**: Real-time bidirectional communication with clients

### 2. Architecture Components

```mermaid
graph TB
    subgraph Client Layer
        C1[Player Client 1]
        C2[Player Client 2]
    end
    
    subgraph Server Layer
        WS[WebSocket Server]
        GS[GameState]
        TE[TimingEngine]
        IQ[InputQueue]
        SM[StateMachine]
    end
    
    subgraph Async Components
        PH[PromiseHandler]
        EE[EventEmitter]
        TM[TimeoutManager]
    end
    
    C1 <-->|WebSocket| WS
    C2 <-->|WebSocket| WS
    WS --> IQ
    IQ --> PH
    PH --> GS
    GS <--> TE
    TE <--> SM
    SM --> EE
    EE --> WS
    TE --> TM
```

### 3. Key Implementation Patterns

#### A. Async TimingEngine

```typescript
import { EventEmitter } from 'events';

export class AsyncTimingEngine extends EventEmitter {
    private gameState: GameState;
    private stateMachine: GameStateMachine;
    private pendingInputs: Map<string, PendingInput>;
    
    constructor(gameState: GameState) {
        super();
        this.gameState = gameState;
        this.stateMachine = new GameStateMachine(this);
        this.pendingInputs = new Map();
    }
    
    // Main async game loop
    async runGameLoop(): Promise<void> {
        while (this.stateMachine.getStatus() !== GameStatus.COMPLETED) {
            try {
                // Process the current state
                const nextAction = await this.stateMachine.processCurrentState();
                
                // Handle different action types
                switch (nextAction.type) {
                    case 'WAIT_FOR_INPUT':
                        await this.waitForPlayerInput(nextAction);
                        break;
                    case 'EXECUTE_EFFECT':
                        await this.executeEffect(nextAction.effect);
                        break;
                    case 'ADVANCE_STATE':
                        this.stateMachine.advance();
                        break;
                }
                
                // Allow other operations to run
                await this.yieldToEventLoop();
                
            } catch (error) {
                await this.handleError(error);
            }
        }
    }
    
    // Non-blocking wait for player input
    async waitForPlayerInput(inputRequest: InputRequest): Promise<PlayerChoice> {
        return new Promise((resolve, reject) => {
            const inputId = this.generateInputId();
            const timeout = setTimeout(() => {
                this.pendingInputs.delete(inputId);
                reject(new TimeoutError('Player input timeout'));
            }, inputRequest.timeoutMs || 60000); // Default 60 second timeout
            
            
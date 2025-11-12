
# Complete Async Implementation Guide for Innovation Game Engine

## 1. AsyncTimingEngine Implementation

```typescript
import { EventEmitter } from 'events';
import { GameStatus, EventTrigger } from '../types/enums';

interface PendingInput {
    id: string;
    playerId: number;
    type: string;
    resolve: (value: any) => void;
    reject: (error: any) => void;
    timeout: NodeJS.Timeout;
    timestamp: number;
}

interface InputRequest {
    playerId: number;
    type: string;
    options?: any;
    timeoutMs?: number;
}

export class AsyncTimingEngine extends EventEmitter {
    private gameState: GameState;
    private stateMachine: GameStateMachine;
    private pendingInputs: Map<string, PendingInput>;
    private inputIdCounter: number = 0;
    
    constructor(gameState: GameState) {
        super();
        this.gameState = gameState;
        this.stateMachine = new GameStateMachine(this);
        this.pendingInputs = new Map();
    }
    
    // Main async game loop - non-blocking
    async runGameLoop(): Promise<void> {
        this.emit('gameStarted');
        
        while (this.stateMachine.getStatus() !== GameStatus.COMPLETED) {
            try {
                const nextAction = await this.stateMachine.processCurrentState();
                
                switch (nextAction.type) {
                    case 'WAIT_FOR_INPUT':
                        const choice = await this.waitForPlayerInput(nextAction.inputRequest);
                        await this.processPlayerChoice(choice);
                        break;
                        
                    case 'EXECUTE_EFFECT':
                        await this.executeEffect(nextAction.effect);
                        break;
                        
                    case 'ADVANCE_STATE':
                        this.stateMachine.advance();
                        break;
                        
                    case 'CHECK_WIN_CONDITION':
                        await this.checkWinCondition();
                        break;
                }
                
                // Yield to event loop
                await this.yieldToEventLoop();
                
            } catch (error) {
                await this.handleError(error);
            }
        }
        
        this.emit('gameCompleted');
    }
    
    // Non-blocking wait for player input with timeout
    async waitForPlayerInput(inputRequest: InputRequest): Promise<any> {
        return new Promise((resolve, reject) => {
            const inputId = this.generateInputId();
            
            // Set timeout for player response
            const timeout = setTimeout(() => {
                this.pendingInputs.delete(inputId);
                this.emit('inputTimeout', { playerId: inputRequest.playerId });
                reject(new Error(`Player ${inputRequest.playerId} input timeout`));
            }, inputRequest.timeoutMs || 60000);
            
            // Store pending input
            const pendingInput: PendingInput = {
                id: inputId,
                playerId: inputRequest.playerId,
                type: inputRequest.type,
                resolve,
                reject,
                timeout,
                timestamp: Date.now()
            };
            
            this.pendingInputs.set(inputId, pendingInput);
            
            // Notify client that input is needed
            this.emit('inputRequested', {
                inputId,
                playerId: inputRequest.playerId,
                type: inputRequest.type,
                options: inputRequest.options
            });
        });
    }
    
    // Handle incoming player input
    resolvePlayerInput(inputId: string, choice: any): boolean {
        const pendingInput = this.pendingInputs.get(inputId);
        
        if (!pendingInput) {
            return false; // Input already resolved or timed out
        }
        
        // Clear timeout and resolve promise
        clearTimeout(pendingInput.timeout);
        this.pendingInput
import { GameStatus, EventTrigger } from "../types/enums"
import { GameState } from "./GameState"

export class TimginEngine {
    private State: GameState;
    private StateMachine: RulesStateMachine;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }
    
    public StartGame () {
        this.GetMatchState() == GameStatus.STARTED;

    }

    public GetWaitState () {
        if ( this.GetMatchState() == GameStatus.STARTED )
            return;

        return;
    }

    // public async Update(): Promise<void> {
    //     while (this.State.GetStatus() !== GameStatus.COMPLETED) {
    //         try {
    //             const nextState = this.gameState.getNextState();
                
    //             switch (nextState.type) {
    //                 case 'WAIT_INPUT':
    //                     const input = await this.waitForPlayerInput(nextState.request);
    //                     await this.gameState.processPlayerInput(input);
    //                     break;
                        
    //                 case 'EXECUTE_ACTION':
    //                     await this.gameState.executeAction(nextState.action);
    //                     break;
                        
    //                 case 'PROCESS_EFFECT':
    //                     await this.gameState.processEffect(nextState.effect);
    //                     break;
    //             }
                
    //             // Yield control to event loop
    //             await this.yield();
                
    //         } catch (error) {
    //             if (error.name === 'TimeoutError') {
    //                 await this.handleTimeout(error);
    //             } else {
    //                 throw error;
    //             }
    //         }
    //     }
    //     if (this.StateMachine is ExecutionContext executionContext ) {
    //         UpdateExecutionContext(executionContext);
    //     }

    //     else if (stateMachine is ActionWindow actionWindow ) {
    //         if (actionWindow.ActionTaken) {
    //             PopStateMachine<ActionWindow>();
    //             FireTrigger(EventTrigger.OnActionFinished, GetActivePlayer());
    //         }
    //     }
    // }

    public GetMatchState (): GameStatus {
        return GameStatus.ACTIVE;
    }

    public CheckPoint() {

    }

    public FireTrigger( trigger: EventTrigger ) {
        
    }

    public FireCardTrigger() {

    }
}

export class RulesStateMachine {
    private status: GameStatus;
}
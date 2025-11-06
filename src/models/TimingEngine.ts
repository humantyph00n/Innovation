import { GameState } from "./GameState"
import { RulesStateMachine } from "./RulesStateMachine"

export class TimginEngine {
    private State: GameState;
    private StateMachine: RulesStateMachine;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }
    
    StartGame () {

    }

    CheckPoint() {

    }

    FireTrigger() {
        
    }
}
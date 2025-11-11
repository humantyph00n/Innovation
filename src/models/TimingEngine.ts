import { GameStatus, EventTrigger } from "../types/enums"
import { GameState } from "./GameState"

export class TimginEngine {
    private State: GameState;
    private StateMachine: RulesStateMachine;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }
    
    public StartGame () {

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
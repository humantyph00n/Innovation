import { GameState } from "./GameState"

export class RulesEngine {
    private State: GameState ;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }
}
import { GameState } from "./GameState"

export class Effect {
    private State: GameState;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }
}
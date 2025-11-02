import { GameState } from "./GameState"

export class GameHistory {
    private State: GameState ;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }
}
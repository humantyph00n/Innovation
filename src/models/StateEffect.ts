import { GameState } from "./GameState"
import { Card } from "./Card";

export class StateEffect {
    private State: GameState;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }

    public Source() {}
    public OnActivate() {}
}
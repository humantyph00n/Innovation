import { GameState } from "./GameState"

export class PlayerInterface {
    private State: GameState ;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }

    drawCard() {}
    meldCard() {}
    dogmaCard() {}
    achieveCard() {}
    decreeCard() {}
    chooseCard() {}
    chooseValue() {}
}
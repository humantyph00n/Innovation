import { GameState } from "./GameState"
import { Card } from "./Card";

export class PlayerInterface {
    private ID: number;
    private State: GameState;
    
    constructor(data: { playerID, gameState }) {
        this.ID = data.playerID;
        this.State = data.gameState;
    }

    drawCard() { this.State.drawCard(); }
    meldCard( cardToMeld: Card ) { this.State.meldCard( cardToMeld );}
    dogmaCard( cardToDogma: Card ) { this.State.dogmaCard( cardToDogma );}
    achieveCard( cardToAchieve: Card ) { this.State.achieveCard( cardToAchieve );}
    decreeCard( cardToDecree: Card ) { this.State.decreeCard( cardToDecree );}
    chooseCard( cardChosen: Card ) { this.State.chooseCard( cardChosen );}
    chooseValue( valueChosen: number ) { this.State.chooseValue( valueChosen );}
}
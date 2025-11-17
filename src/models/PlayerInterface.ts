import { GameState } from "./GameState"
import { Card } from "./Card";
import { Stack } from "./Stack";

export class PlayerInterface {
    private ID: number;
    private State: GameState;
    
    constructor(data: { playerID, gameState }) {
        this.ID = data.playerID;
        this.State = data.gameState;
    }

    drawCard() { this.State.RulesInterface.drawCard(); }
    meldCard( cardToMeld: Card, location: Card[] | Stack ) { this.State.RulesInterface.meldCard( cardToMeld, location, this.ID );}
    dogmaCard( cardToDogma: Card ) { this.State.RulesInterface.dogmaCard( cardToDogma );}
    achieveCard( cardToAchieve: Card ) { this.State.RulesInterface.achieveCard( cardToAchieve );}
    choose() {}
    choosePlayer() {}
    chooseCards( cardsChosen: Card[] ) { this.State.RulesInterface.chooseCards( cardsChosen );}
    chooseValue( valueChosen: number ) { this.State.RulesInterface.chooseValue( valueChosen );}
    chooseColor() { this.State.RulesInterface.chooseColor(); }
    decreeCard( cardToDecree: Card ) { this.State.RulesInterface.decreeCard( cardToDecree );}
}
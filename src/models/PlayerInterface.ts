// import { CardColor } from "../types/enums";
// import { GameSession } from "./GameSession";
// import { Card } from "./Card";
// import { Stack } from "./Stack";

// export class PlayerInterface {
//     private ID: number;
//     private Session: GameSession;
    
//     constructor(data: { playerID, GameSession }) {
//         this.ID = data.playerID;
//         this.Session = data.GameSession;
//     }

//     drawCard() { this.Session.RulesInterface.drawCard(); }
//     meldCard( cardToMeld: Card, location: Card[] | Stack ) { this.Session.RulesInterface.meldCard( cardToMeld, location, this.ID );}
//     dogmaCard( cardToDogma: Card ) { this.Session.RulesInterface.dogmaCard( cardToDogma );}
//     achieveCard( cardToAchieve: Card ) { this.Session.RulesInterface.achieveCard( cardToAchieve );}
//     choose( index: number ) { this.Session.RulesInterface.choose(index); }
//     choosePlayer( index: number ) { this.Session.RulesInterface.choosePlayer(index); }
//     chooseCards( cardsChosen: Card[] ) { this.Session.RulesInterface.chooseCards( cardsChosen );}
//     chooseValue( valueChosen: number ) { this.Session.RulesInterface.chooseValue( valueChosen );}
//     chooseColor( colorChosen: CardColor ) { this.Session.RulesInterface.chooseColor( colorChosen ); }
//     decreeCard( cardToDecree: Card ) { this.Session.RulesInterface.decreeCard( cardToDecree );}
// }
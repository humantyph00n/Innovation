// import { GameSession } from "./GameSession";
// import { Card } from "./Card";

// export class RulesEffect {
//     protected Session: GameSession;

//     constructor (data: { GameSession }) {
//         this.Session = data.GameSession;
//     }
    
//     public OnActivate () {}
// }

// export class DrawCardEffect extends RulesEffect {
//     private PlayerID: number;

//     constructor(data: { GameSession, playerID }) {
//         super( data.GameSession );
//         this.PlayerID = data.playerID;
//     }

//     public OnActivate () { this.Session.RulesInterface.drawCard(); }
// }

// export class MeldCardEffect extends RulesEffect {
//     private Card: Card;
//     private Location: Card[];
//     private PlayerIndex: number;

//     constructor(data: { GameSession, card, location, playerIndex }) {
//         super( data.GameSession );
//         this.Card = data.card;
//         this.Location = data.location;
//         this.PlayerIndex = data.playerIndex;
//     }

//     public OnActivate () { this.Session.RulesInterface.meldCard( this.Card, this.Location, this.PlayerIndex ); }
// }

// export class DogmaCardEffect extends RulesEffect {
//     private PlayerIndex: number;
//     private Card: Card;

//     constructor(data: { GameSession, playerIndex, card }) {
//         super( data.GameSession );
//         this.PlayerIndex = data.playerIndex;
//         this.Card = data.card;
//     }

//     public OnActivate () { this.Session.RulesInterface.dogmaCard( this.Card ); }
// }

// export class AchieveCardEffect extends RulesEffect {
//     private PlayerID: number;
//     private Card: Card;

//     constructor(data: { GameSession, playerID, card }) {
//         super( data.GameSession );
//         this.PlayerID = data.playerID;
//         this.Card = data.card;
//     }

//     public OnActivate () { this.Session.RulesInterface.achieveCard( this.Card ); }
// }

// export class TuckCardEffect extends RulesEffect {
//     private Card: Card;
//     private Location: Card[];
//     private PlayerIndex: number;

//     constructor(data: { GameSession, card, location, playerIndex }) {
//         super( data.GameSession );
//         this.Card = data.card;
//         this.Location = data.location;
//         this.PlayerIndex = data.playerIndex;
//     }

//     public OnActivate () { this.Session.RulesInterface.tuckCard( this.Card, this.Location, this.PlayerIndex ); }
// }
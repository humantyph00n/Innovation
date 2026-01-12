// import { CardColor } from "../types/enums";
// import { GameSession } from "./GameSession";
// import { Card } from "./Card";
// import { Stack } from "./Stack";

// export class RulesInterface {
//     private Session: GameSession ;
    
//     constructor(data: { GameSession }) {
//         this.Session = data.GameSession;
//     }

//     drawCard() {}
    
//     // Removes a card from a location and places on the bottom of the card's Age and expansion.
//     returnCard(card: Card, location: Card[] | Stack): void {
//         // First, remove the card from its current location
//         if (location instanceof Stack) {
//             location.removeCard(card);
//         } 
//         else {
//             const index = location.findIndex(c => c.cID === card.cID);
//             location.splice(index, 1);
//         }
                
//         // Meld the card to the stack
//         this.Session.getAges()[card.getExpansion()].getAgePile(card.getAge()).push(card);

//         console.log(`A card was returned to ${card.getAge()} age`);
//     }

//     // Removes a card from a location and places onto top of the provided player's stack of the card's color.
//     meldCard(card: Card, location: Card[] | Stack, playerIndex: number): void {
//         // First, remove the card from its current location
//         if (location instanceof Stack) {
//             location.removeCard(card);
//         } 
//         else {
//             const index = location.findIndex(c => c.cID === card.cID);
//             location.splice(index, 1);
//         }

//         // Now get the appropriate stack
//         let targetStack = this.Session.getPlayerStack(playerIndex, card.cColor);
        
//         // If no stack exists for this color, create a new one
//         if (!targetStack) {
//             targetStack = new Stack(card.cColor);
//             const playerStacks = this.Session.getPlayerStacks(playerIndex);
//             playerStacks.push(targetStack);
//         }
        
//         // Meld the card to the stack
//         targetStack.meld(card);

//         // console.log(`${card.cName} melded to ${this.State.getPlayerInfo(playerIndex).username}'s ${card.cColor} stack`);
//     }

//     // Removes a card from a location and places on the bottom of the provided player's stack of the card's color.
//     tuckCard(card: Card, location: Card[], playerIndex: number): void {
//         // First, remove the card from its current location
//         if (location instanceof Stack) {
//             location.removeCard(card);
//         } 
//         else {
//             const index = location.findIndex(c => c.cID === card.cID);
//             location.splice(index, 1);
//         }

//         // Now get the appropriate stack
//         let targetStack = this.Session.getPlayerStack(playerIndex, card.cColor);
        
//         // If no stack exists for this color, create a new one
//         if (!targetStack) {
//             targetStack = new Stack(card.cColor);
//             const playerStacks = this.Session.getPlayerStacks(playerIndex);
//             playerStacks.push(targetStack);
//         }
        
//         // tuck the card to the stack
//         targetStack.tuck(card);

//         // console.log(`${card.cName} tucked to ${this.State.getPlayerInfo(playerIndex).username}'s ${card.cColor} stack`);
//     }

//     dogmaCard(card: Card) {}
//     selfExecuteCard(card: Card) {}
//     achieveCard(card: Card) {}
//     choose(index: number) {}
//     choosePlayer(index: number) {}
//     chooseCards(cards: Card[]) {}
//     chooseValue(value: number) {}
//     chooseColor(color: CardColor) {}

//     // Transfers a card from one location to another
//     transferCard(card: Card, fromLocation: Card[] | Stack, toLocation: Card[] | Stack): void {
//         // Remove the card from its current location
//         if (fromLocation instanceof Stack) {
//             fromLocation.removeCard(card);
//         } 
//         else {
//             const index = fromLocation.findIndex(c => c.cID === card.cID);
//             fromLocation.splice(index, 1);
//         }

//         // Add the card to the new location
//         if (toLocation instanceof Stack) {
//             toLocation.meld(card);
//         } 
//         else {
//             toLocation.push(card);
//         }

//         console.log(`${card.cName} transferred from ${fromLocation} to ${toLocation}`);
//     }

//     exchangeCard() {}
    
//     // Removes a card from a location
//     junkCard(card: Card, location: Card[] | Stack): void {
//         // Remove the card from its current location
//         if (location instanceof Stack) {
//             location.removeCard(card);
//         } 
//         else {
//             const index = location.findIndex(c => c.cID === card.cID);
//             location.splice(index, 1);
//         }
//     }

//     parley() {}

//     // Echos of the Past
//     promoteCard() {}
//     auspiceCard() {}

//     //Figures in the Sand
//     decreeCard(card: Card) {}
//     fadeCard() {}

//     //Cities of Destiny
//     endorseEffect() {}

//     //Artifacts of History
//     digCard() {}
//     seizeCard() {}
//     showcaseCard () {}

//     //The Unseen
//     safeguardCard () {}
// }
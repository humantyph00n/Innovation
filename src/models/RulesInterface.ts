import { GameState } from "./GameState"
import { Card } from "./Card"
import { Stack } from "./Stack"

export class RulesInterface {
    private State: GameState ;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }

    drawCard() {}
    returnCard() {}

    /**
     * Melds a card to the appropriate player's stack
     * @param card - The card to meld
     * @param playerId - The player's ID (user ID)
     * @returns true if successful, false otherwise
     */
    meldCard(card: Card, playerId: number): boolean {
        // Get the player index from the user ID
        const playerIndex = this.State.getPlayerIndexByUserId(playerId);
        if (playerIndex === -1) {
            console.error(`Player with ID ${playerId} not found`);
            return false;
        }

        // First, remove the card from its current location
        // Check if it's in the player's hand
        const removedFromHand = this.State.removeFromPlayerHand(playerIndex, card.cID);
        
        // If not in hand, check all player stacks (it might be on the board already)
        if (!removedFromHand) {
            const playerStacks = this.State.getPlayerStacks(playerIndex);
            for (const stack of playerStacks) {
                const removedCard = stack.removeCard(card.cID);
                if (removedCard) {
                    break;
                }
            }
            
            // Also check other players' stacks in case it's being transferred
            for (let i = 0; i < this.State.getPlayerCount(); i++) {
                if (i !== playerIndex) {
                    const otherPlayerStacks = this.State.getPlayerStacks(i);
                    for (const stack of otherPlayerStacks) {
                        const removedCard = stack.removeCard(card.cID);
                        if (removedCard) {
                            break;
                        }
                    }
                }
            }
        }

        // Now meld the card to the appropriate stack
        let targetStack = this.State.getPlayerStack(playerIndex, card.cColor);
        
        // If no stack exists for this color, create a new one
        if (!targetStack) {
            targetStack = new Stack(card.cColor);
            const playerStacks = this.State.getPlayerStacks(playerIndex);
            playerStacks.push(targetStack);
        }
        
        // Meld the card to the stack
        targetStack.meld(card);
        
        console.log(`Card ${card.cName} melded to player ${playerId}'s ${card.cColor} stack`);
        return true;
    }

    //
    tuckCard() {}
    dogmaCard() {}
    selfExecuteCard() {}
    achieveCard() {}
    chooseCard() {}
    chooseValue() {}
    transferCard() {}
    exchangeCard() {}
    junkCard() {}
    parley() {}

    // Echos of the Past
    promoteCard() {}
    auspiceCard() {}

    //Figures in the Sand
    decreeCard() {}
    fadeCard() {}

    //Cities of Destiny
    endorseEffect() {}

    //Artifacts of History
    digCard() {}
    seizeCard() {}
    showcaseCard () {}

    //The Unseen
    safeguardCard () {}
}
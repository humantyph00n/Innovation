import { GameState } from "./GameState"

export class RulesInterface {
    private State: GameState ;
    
    constructor(data: { gameState }) {
        this.State = data.gameState;
    }

    drawCard() {}
    returnCard() {}
    meldCard() {}
    tuckCard() {}
    dogmaCard() {}
    selfExecuteCard() {}
    achieveCard() {}
    chooseCard() {}
    chooseValue() {}
    transferCard() {}
    exchangeCard() {}
    junkCard() {}
    parleyEffect() {}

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
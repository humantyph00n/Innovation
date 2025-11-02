module.exports = class RulesInterface {
    constructor( gameState ) {
        this.GameState = gameState;
    }

    drawCard() {}
    returnCard() {}
    meldCard() {}
    tuckCard() {}
    dogmaCard() {}
    selfExecuteCard() {}
    achieveCard() {}
    decreeCard() {}
    chooseCard() {}
    chooseNumber() {}
    transferCard() {}
    exchangeCard() {}
}
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlayerInterface = void 0;
var PlayerInterface = /** @class */ (function () {
    function PlayerInterface(data) {
        this.ID = data.playerID;
        this.State = data.gameState;
    }
    PlayerInterface.prototype.drawCard = function () { this.State.RulesInterface.drawCard(); };
    PlayerInterface.prototype.meldCard = function (cardToMeld, location) { this.State.RulesInterface.meldCard(cardToMeld, location, this.ID); };
    PlayerInterface.prototype.dogmaCard = function (cardToDogma) { this.State.RulesInterface.dogmaCard(cardToDogma); };
    PlayerInterface.prototype.achieveCard = function (cardToAchieve) { this.State.RulesInterface.achieveCard(cardToAchieve); };
    PlayerInterface.prototype.decreeCard = function (cardToDecree) { this.State.RulesInterface.decreeCard(cardToDecree); };
    PlayerInterface.prototype.chooseCards = function (cardsChosen) { this.State.RulesInterface.chooseCards(cardsChosen); };
    PlayerInterface.prototype.chooseValue = function (valueChosen) { this.State.RulesInterface.chooseValue(valueChosen); };
    return PlayerInterface;
}());
exports.PlayerInterface = PlayerInterface;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RulesInterface = void 0;
var Stack_1 = require("./Stack");
var RulesInterface = /** @class */ (function () {
    function RulesInterface(data) {
        this.State = data.gameState;
    }
    RulesInterface.prototype.drawCard = function () { };
    // Removes a card from a location and places on the bottom of the card's Age and expansion.
    RulesInterface.prototype.returnCard = function (card, location) {
        // First, remove the card from its current location
        if (location instanceof Stack_1.Stack) {
            location.removeCard(card);
        }
        else {
            var index = location.findIndex(function (c) { return c.cID === card.cID; });
            location.splice(index, 1);
        }
        // Meld the card to the stack
        this.State.getAges()[card.getExpansion()].getAgePile(card.getAge()).push(card);
        console.log("A card was returned to ".concat(card.getAge(), " age"));
    };
    // Removes a card from a location and places onto top of the provided player's stack of the card's color.
    RulesInterface.prototype.meldCard = function (card, location, playerIndex) {
        // First, remove the card from its current location
        if (location instanceof Stack_1.Stack) {
            location.removeCard(card);
        }
        else {
            var index = location.findIndex(function (c) { return c.cID === card.cID; });
            location.splice(index, 1);
        }
        // Now get the appropriate stack
        var targetStack = this.State.getPlayerStack(playerIndex, card.cColor);
        // If no stack exists for this color, create a new one
        if (!targetStack) {
            targetStack = new Stack_1.Stack(card.cColor);
            var playerStacks = this.State.getPlayerStacks(playerIndex);
            playerStacks.push(targetStack);
        }
        // Meld the card to the stack
        targetStack.meld(card);
        // console.log(`${card.cName} melded to ${this.State.getPlayerInfo(playerIndex).username}'s ${card.cColor} stack`);
    };
    // Removes a card from a location and places on the bottom of the provided player's stack of the card's color.
    RulesInterface.prototype.tuckCard = function (card, location, playerIndex) {
        // First, remove the card from its current location
        if (location instanceof Stack_1.Stack) {
            location.removeCard(card);
        }
        else {
            var index = location.findIndex(function (c) { return c.cID === card.cID; });
            location.splice(index, 1);
        }
        // Now get the appropriate stack
        var targetStack = this.State.getPlayerStack(playerIndex, card.cColor);
        // If no stack exists for this color, create a new one
        if (!targetStack) {
            targetStack = new Stack_1.Stack(card.cColor);
            var playerStacks = this.State.getPlayerStacks(playerIndex);
            playerStacks.push(targetStack);
        }
        // tuck the card to the stack
        targetStack.tuck(card);
        // console.log(`${card.cName} tucked to ${this.State.getPlayerInfo(playerIndex).username}'s ${card.cColor} stack`);
    };
    RulesInterface.prototype.dogmaCard = function (card) { };
    RulesInterface.prototype.selfExecuteCard = function () { };
    RulesInterface.prototype.achieveCard = function (card) { };
    RulesInterface.prototype.choose = function () { };
    RulesInterface.prototype.choosePlayer = function () { };
    RulesInterface.prototype.chooseCards = function (cards) { };
    RulesInterface.prototype.chooseValue = function (value) { };
    RulesInterface.prototype.chooseColor = function () { };
    // Transfers a card from one location to another
    RulesInterface.prototype.transferCard = function (card, fromLocation, toLocation) {
        // Remove the card from its current location
        if (fromLocation instanceof Stack_1.Stack) {
            fromLocation.removeCard(card);
        }
        else {
            var index = fromLocation.findIndex(function (c) { return c.cID === card.cID; });
            fromLocation.splice(index, 1);
        }
        // Add the card to the new location
        if (toLocation instanceof Stack_1.Stack) {
            toLocation.meld(card);
        }
        else {
            toLocation.push(card);
        }
        console.log("".concat(card.cName, " transferred from ").concat(fromLocation, " to ").concat(toLocation));
    };
    RulesInterface.prototype.exchangeCard = function () { };
    // Removes a card from a location
    RulesInterface.prototype.junkCard = function (card, location) {
        // Remove the card from its current location
        if (location instanceof Stack_1.Stack) {
            location.removeCard(card);
        }
        else {
            var index = location.findIndex(function (c) { return c.cID === card.cID; });
            location.splice(index, 1);
        }
    };
    RulesInterface.prototype.parley = function () { };
    // Echos of the Past
    RulesInterface.prototype.promoteCard = function () { };
    RulesInterface.prototype.auspiceCard = function () { };
    //Figures in the Sand
    RulesInterface.prototype.decreeCard = function (card) { };
    RulesInterface.prototype.fadeCard = function () { };
    //Cities of Destiny
    RulesInterface.prototype.endorseEffect = function () { };
    //Artifacts of History
    RulesInterface.prototype.digCard = function () { };
    RulesInterface.prototype.seizeCard = function () { };
    RulesInterface.prototype.showcaseCard = function () { };
    //The Unseen
    RulesInterface.prototype.safeguardCard = function () { };
    return RulesInterface;
}());
exports.RulesInterface = RulesInterface;

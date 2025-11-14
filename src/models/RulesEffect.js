"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.TuckCardEffect = exports.AchieveCardEffect = exports.DogmaCardEffect = exports.MeldCardEffect = exports.DrawCardEffect = exports.RulesEffect = void 0;
var RulesEffect = /** @class */ (function () {
    function RulesEffect(data) {
        this.State = data.gameState;
    }
    RulesEffect.prototype.OnActivate = function () { };
    return RulesEffect;
}());
exports.RulesEffect = RulesEffect;
var DrawCardEffect = /** @class */ (function (_super) {
    __extends(DrawCardEffect, _super);
    function DrawCardEffect(data) {
        var _this = _super.call(this, data.gameState) || this;
        _this.PlayerID = data.playerID;
        return _this;
    }
    DrawCardEffect.prototype.OnActivate = function () { this.State.RulesInterface.drawCard(); };
    return DrawCardEffect;
}(RulesEffect));
exports.DrawCardEffect = DrawCardEffect;
var MeldCardEffect = /** @class */ (function (_super) {
    __extends(MeldCardEffect, _super);
    function MeldCardEffect(data) {
        var _this = _super.call(this, data.gameState) || this;
        _this.Card = data.card;
        _this.Location = data.location;
        _this.PlayerIndex = data.playerIndex;
        return _this;
    }
    MeldCardEffect.prototype.OnActivate = function () { this.State.RulesInterface.meldCard(this.Card, this.Location, this.PlayerIndex); };
    return MeldCardEffect;
}(RulesEffect));
exports.MeldCardEffect = MeldCardEffect;
var DogmaCardEffect = /** @class */ (function (_super) {
    __extends(DogmaCardEffect, _super);
    function DogmaCardEffect(data) {
        var _this = _super.call(this, data.gameState) || this;
        _this.PlayerIndex = data.playerIndex;
        _this.Card = data.card;
        return _this;
    }
    DogmaCardEffect.prototype.OnActivate = function () { this.State.RulesInterface.dogmaCard(this.Card); };
    return DogmaCardEffect;
}(RulesEffect));
exports.DogmaCardEffect = DogmaCardEffect;
var AchieveCardEffect = /** @class */ (function (_super) {
    __extends(AchieveCardEffect, _super);
    function AchieveCardEffect(data) {
        var _this = _super.call(this, data.gameState) || this;
        _this.PlayerID = data.playerID;
        _this.Card = data.card;
        return _this;
    }
    AchieveCardEffect.prototype.OnActivate = function () { this.State.RulesInterface.achieveCard(this.Card); };
    return AchieveCardEffect;
}(RulesEffect));
exports.AchieveCardEffect = AchieveCardEffect;
var TuckCardEffect = /** @class */ (function (_super) {
    __extends(TuckCardEffect, _super);
    function TuckCardEffect(data) {
        var _this = _super.call(this, data.gameState) || this;
        _this.Card = data.card;
        _this.Location = data.location;
        _this.PlayerIndex = data.playerIndex;
        return _this;
    }
    TuckCardEffect.prototype.OnActivate = function () { this.State.RulesInterface.tuckCard(this.Card, this.Location, this.PlayerIndex); };
    return TuckCardEffect;
}(RulesEffect));
exports.TuckCardEffect = TuckCardEffect;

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
exports.AgeValueModifier = exports.DecreeRequirementModifier = exports.AchievementTotalModifier = exports.ScoreTotalModifer = exports.StateEffect = void 0;
var enums_1 = require("../types/enums");
var StateEffect = /** @class */ (function () {
    function StateEffect(data) {
        this.State = data.gameState;
        this.Scope = enums_1.RulesScope.INTRINSIC;
    }
    StateEffect.prototype.Source = function () { };
    StateEffect.prototype.OnActivate = function () { };
    StateEffect.prototype.getScoreTotalModifier = function (context) { return 0; };
    StateEffect.prototype.getAchievementTotalModifier = function (context) { return 0; };
    StateEffect.prototype.getDecreeRequirementModifier = function (context, decree) { return false; };
    StateEffect.prototype.getAgeValueModifier = function (context) { return 0; };
    return StateEffect;
}());
exports.StateEffect = StateEffect;
var ScoreTotalModifer = /** @class */ (function (_super) {
    __extends(ScoreTotalModifer, _super);
    function ScoreTotalModifer(data) {
        var _this = _super.call(this, data.gameState) || this;
        _this.Modifier = data.modifier;
        return _this;
    }
    ScoreTotalModifer.prototype.getScoreTotalModifier = function (context) { return this.Modifier; };
    return ScoreTotalModifer;
}(StateEffect));
exports.ScoreTotalModifer = ScoreTotalModifer;
var AchievementTotalModifier = /** @class */ (function (_super) {
    __extends(AchievementTotalModifier, _super);
    function AchievementTotalModifier(data) {
        var _this = _super.call(this, data.gameState) || this;
        _this.Modifier = data.modifier;
        return _this;
    }
    AchievementTotalModifier.prototype.getAchievementTotalModifier = function (context) { return this.Modifier; };
    return AchievementTotalModifier;
}(StateEffect));
exports.AchievementTotalModifier = AchievementTotalModifier;
var DecreeRequirementModifier = /** @class */ (function (_super) {
    __extends(DecreeRequirementModifier, _super);
    function DecreeRequirementModifier(data) {
        var _this = _super.call(this, data.gameState) || this;
        _this.Decree = data.decree;
        return _this;
    }
    DecreeRequirementModifier.prototype.getDecreeRequirementModifier = function (context, decree) { return this.Decree == decree; };
    return DecreeRequirementModifier;
}(StateEffect));
exports.DecreeRequirementModifier = DecreeRequirementModifier;
var AgeValueModifier = /** @class */ (function (_super) {
    __extends(AgeValueModifier, _super);
    function AgeValueModifier(data) {
        var _this = _super.call(this, data.gameState) || this;
        _this.Scope = enums_1.RulesScope.DOGMA;
        _this.Modifier = data.modifier;
        return _this;
    }
    AgeValueModifier.prototype.getAgeValueModifier = function (context) { return this.Modifier; };
    return AgeValueModifier;
}(StateEffect));
exports.AgeValueModifier = AgeValueModifier;

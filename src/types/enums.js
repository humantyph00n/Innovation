"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Decrees = exports.UnseenSpecialAchievement = exports.CitiesSpecialAchievement = exports.EchosSpecialAchievement = exports.BaseSpecialAchievement = exports.DogmaEffectType = exports.ActionType = exports.SplayDirection = exports.IconType = exports.CardColor = exports.RulesScope = exports.EventTrigger = exports.PlayerStatus = exports.CardSet = exports.GameMode = exports.GameStatus = void 0;
// Core enums for the Innovation game
var GameStatus;
(function (GameStatus) {
    GameStatus[GameStatus["LOBBY"] = 0] = "LOBBY";
    GameStatus[GameStatus["STARTED"] = 1] = "STARTED";
    GameStatus[GameStatus["ACTIVE"] = 2] = "ACTIVE";
    GameStatus[GameStatus["COMPLETED"] = 3] = "COMPLETED";
})(GameStatus || (exports.GameStatus = GameStatus = {}));
var GameMode;
(function (GameMode) {
    GameMode[GameMode["FFA"] = 0] = "FFA";
    GameMode[GameMode["TEAM"] = 1] = "TEAM"; // team mode
})(GameMode || (exports.GameMode = GameMode = {}));
var CardSet;
(function (CardSet) {
    CardSet["BASE"] = "base";
    CardSet["ECHOES"] = "echoes";
    CardSet["FIGURES"] = "figures";
    CardSet["CITIES"] = "cities";
    CardSet["ARTIFACTS"] = "artifacts";
    CardSet["UNSEEN"] = "unseen";
})(CardSet || (exports.CardSet = CardSet = {}));
var PlayerStatus;
(function (PlayerStatus) {
    PlayerStatus[PlayerStatus["ACTIVE"] = 0] = "ACTIVE";
    PlayerStatus[PlayerStatus["WAITING"] = 1] = "WAITING";
    PlayerStatus[PlayerStatus["RESIGNED"] = 2] = "RESIGNED";
})(PlayerStatus || (exports.PlayerStatus = PlayerStatus = {}));
var EventTrigger;
(function (EventTrigger) {
    EventTrigger[EventTrigger["ONDRAW"] = 0] = "ONDRAW";
    EventTrigger[EventTrigger["ONMELD"] = 1] = "ONMELD";
    EventTrigger[EventTrigger["WHENMELD"] = 2] = "WHENMELD";
    EventTrigger[EventTrigger["ONDOGMA"] = 3] = "ONDOGMA";
    EventTrigger[EventTrigger["ONACHIEVE"] = 4] = "ONACHIEVE";
    EventTrigger[EventTrigger["ONTUCK"] = 5] = "ONTUCK";
    EventTrigger[EventTrigger["ONSCORE"] = 6] = "ONSCORE";
    EventTrigger[EventTrigger["ONRETURN"] = 7] = "ONRETURN";
    EventTrigger[EventTrigger["ONJUNK"] = 8] = "ONJUNK";
    EventTrigger[EventTrigger["ONFORESHADOW"] = 9] = "ONFORESHADOW";
})(EventTrigger || (exports.EventTrigger = EventTrigger = {}));
var RulesScope;
(function (RulesScope) {
    RulesScope[RulesScope["INTRINSIC"] = 0] = "INTRINSIC";
    RulesScope[RulesScope["DOGMA"] = 1] = "DOGMA";
})(RulesScope || (exports.RulesScope = RulesScope = {}));
var CardColor;
(function (CardColor) {
    CardColor[CardColor["RED"] = 0] = "RED";
    CardColor[CardColor["BLUE"] = 1] = "BLUE";
    CardColor[CardColor["GREEN"] = 2] = "GREEN";
    CardColor[CardColor["YELLOW"] = 3] = "YELLOW";
    CardColor[CardColor["PURPLE"] = 4] = "PURPLE";
})(CardColor || (exports.CardColor = CardColor = {}));
var IconType;
(function (IconType) {
    IconType["CASTLE"] = "castle";
    IconType["CROWN"] = "crown";
    IconType["LEAF"] = "leaf";
    IconType["LIGHTBULB"] = "lightbulb";
    IconType["FACTORY"] = "factory";
    IconType["CLOCK"] = "clock";
    IconType["UNSEEN"] = "unseen";
})(IconType || (exports.IconType = IconType = {}));
var SplayDirection;
(function (SplayDirection) {
    SplayDirection["NONE"] = "none";
    SplayDirection["LEFT"] = "left";
    SplayDirection["RIGHT"] = "right";
    SplayDirection["UP"] = "up";
    SplayDirection["ASLANT"] = "aslant";
})(SplayDirection || (exports.SplayDirection = SplayDirection = {}));
var ActionType;
(function (ActionType) {
    ActionType[ActionType["DRAW"] = 0] = "DRAW";
    ActionType[ActionType["MELD"] = 1] = "MELD";
    ActionType[ActionType["DOGMA"] = 2] = "DOGMA";
    ActionType[ActionType["ACHIEVE"] = 3] = "ACHIEVE";
    ActionType[ActionType["DECREE"] = 4] = "DECREE";
})(ActionType || (exports.ActionType = ActionType = {}));
var DogmaEffectType;
(function (DogmaEffectType) {
    DogmaEffectType[DogmaEffectType["NON_DEMAND"] = 0] = "NON_DEMAND";
    DogmaEffectType[DogmaEffectType["DEMAND"] = 1] = "DEMAND";
    DogmaEffectType[DogmaEffectType["COMPEL"] = 2] = "COMPEL";
})(DogmaEffectType || (exports.DogmaEffectType = DogmaEffectType = {}));
var BaseSpecialAchievement;
(function (BaseSpecialAchievement) {
    BaseSpecialAchievement[BaseSpecialAchievement["MONUMENT"] = 0] = "MONUMENT";
    BaseSpecialAchievement[BaseSpecialAchievement["EMPIRE"] = 1] = "EMPIRE";
    BaseSpecialAchievement[BaseSpecialAchievement["WORLD"] = 2] = "WORLD";
    BaseSpecialAchievement[BaseSpecialAchievement["WONDER"] = 3] = "WONDER";
    BaseSpecialAchievement[BaseSpecialAchievement["UNIVERSE"] = 4] = "UNIVERSE";
})(BaseSpecialAchievement || (exports.BaseSpecialAchievement = BaseSpecialAchievement = {}));
var EchosSpecialAchievement;
(function (EchosSpecialAchievement) {
    EchosSpecialAchievement[EchosSpecialAchievement["SUPREMACY"] = 0] = "SUPREMACY";
    EchosSpecialAchievement[EchosSpecialAchievement["DESTINY"] = 1] = "DESTINY";
    EchosSpecialAchievement[EchosSpecialAchievement["WEALTH"] = 2] = "WEALTH";
    EchosSpecialAchievement[EchosSpecialAchievement["HERITAGE"] = 3] = "HERITAGE";
    EchosSpecialAchievement[EchosSpecialAchievement["HISTORY"] = 4] = "HISTORY";
})(EchosSpecialAchievement || (exports.EchosSpecialAchievement = EchosSpecialAchievement = {}));
var CitiesSpecialAchievement;
(function (CitiesSpecialAchievement) {
    CitiesSpecialAchievement[CitiesSpecialAchievement["TRADITION"] = 0] = "TRADITION";
    CitiesSpecialAchievement[CitiesSpecialAchievement["REPUTE"] = 1] = "REPUTE";
    CitiesSpecialAchievement[CitiesSpecialAchievement["FAME"] = 2] = "FAME";
    CitiesSpecialAchievement[CitiesSpecialAchievement["GLORY"] = 3] = "GLORY";
    CitiesSpecialAchievement[CitiesSpecialAchievement["VICTORY"] = 4] = "VICTORY";
})(CitiesSpecialAchievement || (exports.CitiesSpecialAchievement = CitiesSpecialAchievement = {}));
var UnseenSpecialAchievement;
(function (UnseenSpecialAchievement) {
    UnseenSpecialAchievement[UnseenSpecialAchievement["CONFIDENCE"] = 0] = "CONFIDENCE";
    UnseenSpecialAchievement[UnseenSpecialAchievement["ZEN"] = 1] = "ZEN";
    UnseenSpecialAchievement[UnseenSpecialAchievement["ANONYMITY"] = 2] = "ANONYMITY";
    UnseenSpecialAchievement[UnseenSpecialAchievement["FOLKLORE"] = 3] = "FOLKLORE";
    UnseenSpecialAchievement[UnseenSpecialAchievement["MYSTERY"] = 4] = "MYSTERY";
})(UnseenSpecialAchievement || (exports.UnseenSpecialAchievement = UnseenSpecialAchievement = {}));
var Decrees;
(function (Decrees) {
    Decrees[Decrees["ADVANCEMENT"] = 0] = "ADVANCEMENT";
    Decrees[Decrees["EXPANSION"] = 1] = "EXPANSION";
    Decrees[Decrees["RIVALRY"] = 2] = "RIVALRY";
    Decrees[Decrees["TRADE"] = 3] = "TRADE";
    Decrees[Decrees["WAR"] = 4] = "WAR";
})(Decrees || (exports.Decrees = Decrees = {}));

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameState = void 0;
var enums_1 = require("../types/enums");
var CardDatabase_1 = require("./CardDatabase");
var gameStates = [];
var GameState = /** @class */ (function () {
    function GameState(data) {
        // Game State configuration
        // this.gsServer = data.server;
        this.gsInstanceID = data.instanceID;
        this.gsConfig = data.gameConfig;
        this.gsCardDB = CardDatabase_1.CardDatabase.getInstance();
        // Initialize ages and achievements 
        this.gsInnovations = new Map();
        this.gsAchievements = [];
        this.gsSpecialAchievements = new Map();
        //this.SetupGame();
        // Initialize player arrays
        // this.gsPlayerIDs = data.gameConfig.GetPlayers();
        this.gsHands = [];
        this.gsStacks = [];
        this.gsScorePiles = [];
        this.gsClaimedAchievements = [];
        this.gsForecasts = [];
        this.gsClaimedDecrees = [];
        this.gsDisplays = [];
        this.gsShowcases = [];
        this.gsSafes = [];
        // Initialize arrays for each player
        for (var i = 0; i < this.gsConfig.GetPlayers().length; i++) {
            this.gsHands[i] = [];
            this.gsStacks[i] = [];
            this.gsScorePiles[i] = [];
            this.gsClaimedAchievements[i] = [];
            this.gsForecasts[i] = [];
            this.gsClaimedDecrees[i] = [];
            this.gsDisplays[i] = null;
            this.gsShowcases[i] = [];
            this.gsSafes[i] = null;
        }
    }
    GameState.prototype.GetStatus = function () {
        return this.gsStatus;
    };
    // getDecidingPlayer(): { userId: number; username: string } {
    //     return {
    //         userId: this.userIds[this.gsDecidingPlayer],
    //         username: this.usernames[this.gsDecidingPlayer]
    //     };
    // }
    // Setup innovations by loading from DB and shuffling
    GameState.prototype.SetupGame = function () {
        var _this = this;
        // Load and setup Ages
        this.LoadInnovationsFromDB();
        this.gsInnovations.forEach(function (ageMap) {
            ageMap.forEach(function (age) {
                // Shuffle each age in place
                _this.ShuffleAge(age);
            });
        });
        // Setup Achievements
        this.gsInnovations[enums_1.CardSet.BASE].forEach(function (age) {
            if (age !== 0 && age !== age.length)
                _this.gsAchievements.push(age.splice(0, 1));
        });
        // Setup Special Achievements
        this.LoadSpecialAchievementsFromDB(enums_1.CardSet.BASE);
        if (this.gsConfig.GetExpansions().includes(enums_1.CardSet.ECHOES))
            this.LoadSpecialAchievementsFromDB(enums_1.CardSet.ECHOES);
        if (this.gsConfig.GetExpansions().includes(enums_1.CardSet.FIGURES)) {
        }
        if (this.gsConfig.GetExpansions().includes(enums_1.CardSet.CITIES))
            this.LoadSpecialAchievementsFromDB(enums_1.CardSet.CITIES);
        if (this.gsConfig.GetExpansions().includes(enums_1.CardSet.ARTIFACTS)) {
        }
        if (this.gsConfig.GetExpansions().includes(enums_1.CardSet.UNSEEN))
            this.LoadSpecialAchievementsFromDB(enums_1.CardSet.UNSEEN);
    };
    // Load ages from CardDatabase into gsInnovations structure
    GameState.prototype.LoadInnovationsFromDB = function () {
        this.loadCardSet(enums_1.CardSet.BASE);
        for (var _i = 0, _a = this.gsConfig.GetExpansions(); _i < _a.length; _i++) {
            var expansion = _a[_i];
            this.loadCardSet(expansion);
        }
    };
    GameState.prototype.loadCardSet = function (cardSet) {
        var cards = this.gsCardDB.getCardsBySet(cardSet);
        if (!cards)
            return;
        // Use reduce for functional grouping
        var ageMap = cards.reduce(function (map, card) {
            if (!map.has(card.cAge)) {
                map.set(card.cAge, []);
            }
            map.get(card.cAge).push(card);
            return map;
        }, new Map());
        // Ensure all ages 1-10 exist even if empty
        for (var age = 1; age <= 10; age++) {
            ageMap.has(age) ? this.gsInnovations[cardSet].set(age, ageMap[age]) : this.gsInnovations[cardSet].set(age, []);
        }
    };
    // Shuffle cards within an age
    GameState.prototype.ShuffleAge = function (age) {
        var _a;
        for (var i = age.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            _a = [age[j], age[i]], age[i] = _a[0], age[j] = _a[1];
        }
    };
    // Load Special Achievements from CardDatabase into gsSpecialAchievements structure
    GameState.prototype.LoadSpecialAchievementsFromDB = function (cardSet) {
        this.gsSpecialAchievements[cardSet] = new Map();
        for (var _i = 0, _a = this.gsConfig.GetExpansions(); _i < _a.length; _i++) {
            var expansion = _a[_i];
            this.loadCardSet(expansion);
        }
    };
    // Get the ages map
    GameState.prototype.getAges = function () {
        return this.gsInnovations;
    };
    Object.defineProperty(GameState.prototype, "RulesEngine", {
        // Accessors for RulesEngine and RulesInterface
        get: function () {
            return this.gsRules;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(GameState.prototype, "RulesInterface", {
        get: function () {
            return this.gsRulesInterface;
        },
        enumerable: false,
        configurable: true
    });
    GameState.prototype.MarkStateEffectDirty = function () {
        this.gsStateEffectsDirty = true;
    };
    GameState.prototype.GetStateEffects = function () {
        if (this.gsStateEffectsDirty) {
            this.gsStateEffectsDirty = false;
            // Recalculate state effects
            this.mCachedStateEffects = [];
        }
        return this.mCachedStateEffects;
    };
    GameState.retrieveAll = function () {
        return gameStates;
    };
    // Helper methods for accessing player data
    GameState.prototype.getPlayerHand = function (playerIndex) {
        return this.gsHands[playerIndex] || [];
    };
    GameState.prototype.getPlayerStacks = function (playerIndex) {
        return this.gsStacks[playerIndex] || [];
    };
    GameState.prototype.getPlayerStack = function (playerIndex, color) {
        if (!this.gsStacks[playerIndex])
            return null;
        return this.gsStacks[playerIndex].find(function (stack) { return stack.color === color; }) || null;
    };
    GameState.prototype.getPlayerScorePile = function (playerIndex) {
        return this.gsScorePiles[playerIndex] || [];
    };
    GameState.prototype.addToPlayerScorePile = function (playerIndex, card) {
        if (!this.gsScorePiles[playerIndex]) {
            this.gsScorePiles[playerIndex] = [];
        }
        this.gsScorePiles[playerIndex].push(card);
    };
    GameState.prototype.getPlayerTotalScore = function (playerIndex) {
        if (!this.gsScorePiles[playerIndex])
            return 0;
        return this.gsScorePiles[playerIndex].reduce(function (sum, card) { return sum + card.cAge; }, 0);
    };
    GameState.prototype.getPlayerAchievements = function (playerIndex) {
        return this.gsClaimedAchievements[playerIndex] || [];
    };
    GameState.prototype.addPlayerAchievement = function (playerIndex, achievement) {
        if (!this.gsClaimedAchievements[playerIndex]) {
            this.gsClaimedAchievements[playerIndex] = [];
        }
        if (!this.gsClaimedAchievements[playerIndex].find(function (a) { return a.cID === achievement.cID; })) {
            this.gsClaimedAchievements[playerIndex].push(achievement);
            // Sort by age for regular achievements
            this.gsClaimedAchievements[playerIndex].sort(function (a, b) { return a.cAge - b.cAge; });
        }
    };
    GameState.prototype.getPlayerAchievementCount = function (playerIndex) {
        var _a;
        return ((_a = this.gsClaimedAchievements[playerIndex]) === null || _a === void 0 ? void 0 : _a.length) || 0;
    };
    // Get player count
    GameState.prototype.getPlayerCount = function () {
        return this.gsConfig.GetPlayers().length;
    };
    // Get player info by index
    // getPlayerInfo(playerIndex: number): { userId: number; username: string } | null {
    //     if (playerIndex < 0 || playerIndex >= this.gsConfig.GetPlayers().length) return null;
    //     return {
    //         userId: this.gsConfig.GetPlayers()[playerIndex],
    //         username: this.gsPlayerNames[playerIndex]
    //     };
    // }
    // Find player index by userId
    // getPlayerIndexByUserId(userId: number): number {
    //     return this.gsPlayerIDs.indexOf(userId);
    // }
    GameState.prototype.saveGameState = function () { };
    GameState.prototype.loadGameState = function () { };
    return GameState;
}());
exports.GameState = GameState;

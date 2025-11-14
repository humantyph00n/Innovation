"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameConfig = void 0;
var GameConfig = /** @class */ (function () {
    function GameConfig(data) {
        this.gcPlayers = data.players;
        this.gcExpansions = data.expansions;
        this.gcTeams = data.teams;
        this.gcParley = data.parley;
    }
    GameConfig.prototype.GetPlayers = function () {
        return this.gcPlayers;
    };
    GameConfig.prototype.GetExpansions = function () {
        return this.gcExpansions;
    };
    GameConfig.prototype.GetTeams = function () {
        return this.gcTeams;
    };
    GameConfig.prototype.GetParley = function () {
        return this.gcParley;
    };
    return GameConfig;
}());
exports.GameConfig = GameConfig;

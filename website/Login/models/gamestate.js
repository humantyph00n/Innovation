const gameStates = [];

module.exports = class GameState {
    constructor( players, settings ) {
        this.Players = players;
        this.Settings = settings;
        this.activePlayer;
        this.decidingPlayer;
        this.gameLog;
        this.rulesEngine;
    }

    ID;

    saveGameState() {}
    loadGameState() {}

    static retriveAll() {
        return gameStates;
    }
}
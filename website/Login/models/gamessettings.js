module.exports = class GameSettings {
    constructor( umberOfPlayers, expansions, teams, parley ) {
        this.NumberOfPlayers = numberOfPlayers;
        this.Expansions = expansions;
        this.Teams = teams;
        this.Parley = parley;
        this.gameHistory;
    }

    saveGameSettings() {}
    loadGameSettings() {}
}
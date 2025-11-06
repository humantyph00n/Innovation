export class GameConfig {
    private gcNumberofPlayers: number;
    private gcExpansions: string[];
    private gcTeams: boolean;
    private gcParley: boolean;

    constructor(data: { numberOfPlayers, expansions, teams, parley }) {
        this.gcNumberofPlayers = data.numberOfPlayers;
        this.gcExpansions = data.expansions;
        this.gcTeams = data.teams;
        this.gcParley = data.parley;
    }

    saveGameSettings() {}
    loadGameSettings() {}

    GetNumberOfPlayers() {
        return this.gcNumberofPlayers;
    }

    GetExpansions() {
        return this.gcExpansions;
    }

    GetTeams() {
        return this.gcTeams;
    }

    GetParley() {
        return this.gcParley;
    }
}
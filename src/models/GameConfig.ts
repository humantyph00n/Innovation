export class GameConfig {
    private gcPlayers: number[];
    private gcExpansions: string[];
    private gcTeams: boolean;
    private gcParley: boolean;

    constructor(data: { players: number[], expansions: string[], teams: boolean, parley: boolean }) {
        this.gcPlayers = data.players;
        this.gcExpansions = data.expansions;
        this.gcTeams = data.teams;
        this.gcParley = data.parley;
    }

    GetPlayers() {
        return this.gcPlayers;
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
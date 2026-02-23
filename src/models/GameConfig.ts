import { CardSet } from "../Types/enums"

export class GameConfig {
    accessor gcExpansions: CardSet[];
    accessor gcTeams: boolean;
    accessor gcParley: boolean;

    constructor(data: {
        expansions: CardSet[],
        teams: boolean,
        parley: boolean
    }) {
        this.gcExpansions = data.expansions;
        this.gcTeams = data.teams;
        this.gcParley = data.parley;
    }
}
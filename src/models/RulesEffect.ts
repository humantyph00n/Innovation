import { GameState } from "./GameState";
import { Card } from "./Card";

export class RulesEffect {
    protected State: GameState;

    constructor (data: { gameState }) {
        this.State = data.gameState;
    }
    
    public OnActivate () {}
}

export class DrawCardEffect extends RulesEffect {
    private PlayerID: number;

    constructor(data: { gameState, playerID }) {
        super( data.gameState );
        this.PlayerID = data.playerID;
    }

    public OnActivate () { this.State.RulesInterface.drawCard(); }
}

export class MeldCardEffect extends RulesEffect {
    private Card: Card;
    private Location: Card[];
    private PlayerIndex: number;

    constructor(data: { gameState, card, location, playerIndex }) {
        super( data.gameState );
        this.Card = data.card;
        this.Location = data.location;
        this.PlayerIndex = data.playerIndex;
    }

    public OnActivate () { this.State.RulesInterface.meldCard( this.Card, this.Location, this.PlayerIndex ); }
}

export class DogmaCardEffect extends RulesEffect {
    private PlayerIndex: number;
    private Card: Card;

    constructor(data: { gameState, playerIndex, card }) {
        super( data.gameState );
        this.PlayerIndex = data.playerIndex;
        this.Card = data.card;
    }

    public OnActivate () { this.State.RulesInterface.dogmaCard( this.Card ); }
}

export class AchieveCardEffect extends RulesEffect {
    private PlayerID: number;
    private Card: Card;

    constructor(data: { gameState, playerID, card }) {
        super( data.gameState );
        this.PlayerID = data.playerID;
        this.Card = data.card;
    }

    public OnActivate () { this.State.RulesInterface.achieveCard( this.Card ); }
}

export class TuckCardEffect extends RulesEffect {
    private Card: Card;
    private Location: Card[];
    private PlayerIndex: number;

    constructor(data: { gameState, card, location, playerIndex }) {
        super( data.gameState );
        this.Card = data.card;
        this.Location = data.location;
        this.PlayerIndex = data.playerIndex;
    }

    public OnActivate () { this.State.RulesInterface.tuckCard( this.Card, this.Location, this.PlayerIndex ); }
}
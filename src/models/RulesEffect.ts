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
    private PlayerID: number;
    private Card: Card;

    constructor(data: { gameState, playerID, card }) {
        super( data.gameState );
        this.PlayerID = data.playerID;
        this.Card = data.card;
    }

    public OnActivate () { this.State.meldCard( this.Card ); }
}

export class DogmaCardEffect extends RulesEffect {
    private PlayerID: number;
    private Card: Card;

    constructor(data: { gameState, playerID, card }) {
        super( data.gameState );
        this.PlayerID = data.playerID;
        this.Card = data.card;
    }

    public OnActivate () { this.State.dogmaCard( this.Card ); }
}

export class AchieveCardEffect extends RulesEffect {
    private PlayerID: number;
    private Card: Card;

    constructor(data: { gameState, playerID, card }) {
        super( data.gameState );
        this.PlayerID = data.playerID;
        this.Card = data.card;
    }

    public OnActivate () { this.State.achieveCard( this.Card ); }
}
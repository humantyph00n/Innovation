import { GameState } from "./GameState";
import { PlayerState } from "./PlayerState";
import { Card } from "./Card";

export class RulesEffect {
    protected State: GameState;

    constructor (data: { gameState }) {
        this.State = data.gameState;
    }
    public OnActivate () {}
}

export class DrawCardEffect extends RulesEffect {
    private Player: PlayerState;

    constructor(data: { gameState, player }) {
        super( data.gameState );
        this.Player = data.player;
    }

    public OnActivate () { this.State.drawCard(); }
}

export class MeldCardEffect extends RulesEffect {
    private Player: PlayerState;
    private Card: Card;

    constructor(data: { gameState, player, card }) {
        super( data.gameState );
        this.Player = data.player;
        this.Card = data.card;
    }

    public OnActivate () { this.State.meldCard( this.Card ); }
}

export class DogmaCardEffect extends RulesEffect {
    private Player: PlayerState;
    private Card: Card;

    constructor(data: { gameState, player, card }) {
        super( data.gameState );
        this.Player = data.player;
        this.Card = data.card;
    }

    public OnActivate () { this.State.dogmaCard( this.Card ); }
}

export class AchieveCardEffect extends RulesEffect {
    private Player: PlayerState;
    private Card: Card;

    constructor(data: { gameState, player, card }) {
        super( data.gameState );
        this.Player = data.player;
        this.Card = data.card;
    }

    public OnActivate () { this.State.achieveCard( this.Card ); }
}
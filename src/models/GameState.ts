import { GameConfig } from "./GameConfig";
import { PlayerState } from "./PlayerState";
import { PlayerInterface } from "./PlayerInterface";
import { GameHistory } from "./GameHistory";
import { RulesEngine } from "./RulesEngine";
import { Card } from "./Card";

const gameStates = [];

export class GameState {
    // private GameServer: server;
    private InstanceID: number;
    private Config: GameConfig;
    private Players: PlayerState [];
    private PlayerInterfaces: PlayerInterface [];
    private ActivePlayer: number;
    private DecidingPlayer: number;

    private History: GameHistory;
    private Rules: RulesEngine;
    private Ages: Map<string, Card [][]>;
    private Acheivements: Card [];
    private SpecialAchievements: Card [];
    private Decrees: Card [];
    private Museum: Card [];

    constructor(data: { 
        instanceID: number;
        gameConfig: GameConfig;
        players: PlayerState [];
    }) {
        this.InstanceID = data.instanceID;
        this.Config = data.gameConfig;
        this.Players = data.players;
    }

    saveGameState() {}
    loadGameState() {}

    getDecidingPlayer(): PlayerState { return PlayerState[this.DecidingPlayer]; }
    drawCard() { }
    meldCard( cardToMeld: Card ) { }
    dogmaCard( cardToDogma: Card ) { }
    achieveCard( cardToAchieve: Card ) { }
    decreeCard( cardToDecree: Card ) { }
    chooseCard( cardChosen: Card ) { }
    chooseValue( valueChosen: number ) { }

    static retriveAll() {
        return gameStates;
    }
}
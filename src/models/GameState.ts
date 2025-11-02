import { GameConfig } from "./GameConfig";
import { PlayerState } from "./PlayerState";
import { PlayerInterface } from "./PlayerInterface";
import { GameHistory } from "./GameHistory";
import { RulesEngine } from "./RulesEngine";
import { Card } from "./Card";

const gameStates = [];

export class GameState {
    // private GameServer: server;
    private ID: number;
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
        id: number;
        players: PlayerState []; 
        config: GameConfig;
    }) {
        this.ID = data.id;
        this.Config = data.config;
        this.Players = data.players;
    }

    saveGameState() {}
    loadGameState() {}

    static retriveAll() {
        return gameStates;
    }
}
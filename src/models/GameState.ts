import { BaseSpecialAchievement, EchosSpecialAchievement, CitiesSpecialAchievement, UnseenSpecialAchievement, Decrees } from "../types/enums"
import { GameConfig } from "./GameConfig";
import { PlayerState } from "./PlayerState";
import { PlayerInterface } from "./PlayerInterface";
import { GameHistory } from "./GameHistory";
import { RulesEngine } from "./RulesEngine";
import { CardDatabase } from "./CardDatabase";
import { Card } from "./Card";

const gameStates = [];

export class GameState {
    // private GameServer: server; // Server hosting the GameState instance
    private gsInstanceID: number; // ID of the GameState instance
    private gsConfig: GameConfig; // Configuration of the GameState
    private gsPlayers: PlayerState []; // Players in the gameState
    private gsPlayerInterfaces: PlayerInterface []; // Interfaces players use to interact with the GameState
    private gsActivePlayer: number; // Index of player taking a turn
    private gsDecidingPlayer: number; // Index of player currently making a decision

    private gsRules: RulesEngine;
    private gsCardDatabase: CardDatabase;
    private gsHistory: GameHistory;
    private gsAges: Map<string, Card [][]>;
    private gsAcheivements: Map<number, Card>;
    private gsSpecialAchievements: Map<string, Map<string, Card>>;
    private gsBaseSpecialAchievements: Map<BaseSpecialAchievement, Card>;
    private gsEchosSpecialAchievement: Map<EchosSpecialAchievement, Card>;
    private gsCitiesSpecialAchievement: Map<CitiesSpecialAchievement, Card>;
    private gsUnseenSpecialAchievement: Map<UnseenSpecialAchievement, Card>;
    private gsDecrees: Map<Decrees, Card>;
    private gsMuseums: Card [];

    constructor(data: { 
        instanceID: number;
        gameConfig: GameConfig;
        players: PlayerState [];
    }) {
        this.gsInstanceID = data.instanceID;
        this.gsConfig = data.gameConfig;
        this.gsPlayers = data.players;
    }

    saveGameState() {}
    loadGameState() {}

    getDecidingPlayer(): PlayerState { return PlayerState[this.gsDecidingPlayer]; }
    drawCard() { }
    meldCard( cardToMeld: Card ) {
        this.gsPlayers[this.gsDecidingPlayer].meld( cardToMeld );
        this.gsPlayers[this.gsDecidingPlayer].getHand();
    }

    dogmaCard( cardToDogma: Card ) { }

    achieveCard( cardToAchieve: Card ) {
        this.gsPlayers[this.gsDecidingPlayer].addAchievement( this.gsAcheivements[cardToAchieve.age] );
        this.gsAcheivements.delete( cardToAchieve.age );
    }

    decreeCard( cardToDecree: Card ) { }
    chooseCard( cardChosen: Card ) { }
    chooseValue( valueChosen: number ) { }

    static retriveAll() {
        return gameStates;
    }
}
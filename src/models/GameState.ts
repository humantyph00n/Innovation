
import { CardSet, Decrees, PlayerStatus, CardColor, SplayDirection, GameStatus } from "../types/enums"
import { GameConfig } from "./GameConfig";
import { PlayerInterface } from "./PlayerInterface";
import { GameHistory } from "./GameHistory";
import { RulesEngine } from "./RulesEngine";
import { CardDatabase } from "./CardDatabase";
import { Card } from "./Card";
import { Stack } from "./Stack";
import { RulesInterface } from "./RulesInterface";
import { StateEffect } from "./StateEffect";
import { TimginEngine } from "./TimingEngine";

const gameStates = [];

export class GameState {
    // private GameServer: server; // Server hosting the GameState instance
    private gsInstanceID: number; // ID of the GameState instance
    private gsConfig: GameConfig; // Configuration of the GameState
    private gsPlayerInterfaces: PlayerInterface []; // Interfaces players use to interact with the GameState
    private gsTurn: number; // The current turn
    private gsDecidingPlayer: number; // Index of player currently making a decision
    private gsStatus: GameStatus;

    private gsRules: RulesEngine;
    private gsTimingEngine: TimginEngine;
    private gsRulesInterface: RulesInterface;
    private gsCardDatabase: CardDatabase;
    private gsHistory: GameHistory;

    // Player properties as arrays (previously in PlayerState)
    private gsPlayerIDs: number[];
    private gsPlayerNames: string[];
    private gsHands: Card[][];
    private gsStacks: Stack[][];
    private gsScorePiles: Card[][];
    private gsClaimedAchievements: Card[][];
    private gsForecasts: Card[][];
    private gsClaimedDecrees: Card[][];
    private gsDisplays: Card[];
    private gsShowcases: Card[][];
    private gsSafes: Card[][];

    private gsAges: Map<string, Map<number, Card []>>;
    private gsAchievements: Map<number, Card>;
    private gsSpecialAchievements: Map<string, Map<string, Card>>;
    private gsDecrees: Map<Decrees, Card>;
    private gsMuseums: Card [];

    private gsStateEffectsDirty: boolean;
    private mCachedStateEffects: StateEffect[];

    constructor(data: { 
        instanceID: number;
        gameConfig: GameConfig;
        userIds: number[];
        usernames: string[];
    }) {
        this.gsInstanceID = data.instanceID;
        this.gsConfig = data.gameConfig;

        // Initialize ages and achievements 
        this.gsAges = new Map<string, Map<number, Card[]>>();
        this.SetupAges();
        
        // Initialize player arrays
        this.gsPlayerIDs = data.gameConfig.GetPlayers();
        this.gsPlayerNames = data.usernames;
        this.gsHands = [];
        this.gsStacks = [];
        this.gsScorePiles = [];
        this.gsClaimedAchievements = [];
        this.gsForecasts = [];
        this.gsClaimedDecrees = [];
        this.gsDisplays = [];
        this.gsShowcases = [];
        this.gsSafes = [];
        
        // Initialize arrays for each player
        for (let i = 0; i < this.gsPlayerIDs.length; i++) {
            this.gsHands[i] = [];
            this.gsStacks[i] = [];
            this.gsScorePiles[i] = [];
            this.gsClaimedAchievements[i] = [];
            this.gsForecasts[i] = [];
            this.gsClaimedDecrees[i] = [];
            this.gsDisplays[i] = null;
            this.gsShowcases[i] = [];
            this.gsSafes[i] = null;
        }
    }

    public GetStatus(): GameStatus {
        return this.gsStatus;
    }

    // getDecidingPlayer(): { userId: number; username: string } {
    //     return {
    //         userId: this.userIds[this.gsDecidingPlayer],
    //         username: this.usernames[this.gsDecidingPlayer]
    //     };
    // }

    // Load ages from CardDatabase into gsAges structure
    LoadAgesFromDB() {
        const ageMap = new Map<number, Card[]>();

        // Initialize ages 1-10 (or your max age)
        for (let age = 1; age <= 10; age++) {
            const innovations = [];
            ageMap.set(age, innovations);
        }

        this.gsAges.set(CardSet.BASE, ageMap);

        const expansions = this.gsConfig.GetExpansions();
        for (const expansion of expansions) {
            // Create a new Map for each expansion
            const ageMap = new Map<number, Card[]>();

            // Initialize ages 1-10 (or your max age)
            for (let age = 1; age <= 10; age++) {
                const innovations = [];
                ageMap.set(age, innovations);
            }

            this.gsAges.set(expansion, ageMap);
        }
    }
    
    // Shuffle cards within an age
    ShuffleAge(age: Card[]) {
        for (let i = age.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [age[i], age[j]] = [age[j], age[i]];
        }
    }

    // Setup ages by loading from DB and shuffling
    SetupAges(): void {
        this.LoadAgesFromDB();
        this.gsAges.forEach((ageMap) => {
            ageMap.forEach((age) => {
                // Shuffle each age in place
                this.ShuffleAge(age);
            });
        });
    }

    // Get the ages map
    getAges(): Map<string, Map<number, Card []>> {
        return this.gsAges;
    }

    // Accessors for RulesEngine and RulesInterface
    public get RulesEngine(): RulesEngine {
        return this.gsRules;
    }

    public get RulesInterface(): RulesInterface {
        return this.gsRulesInterface;
    }

    public MarkStateEffectDirty(): void {
        this.gsStateEffectsDirty = true;
    }
    
    public GetStateEffects(): StateEffect[] {
        if ( this.gsStateEffectsDirty ) {
            this.gsStateEffectsDirty = false;
            
            // Recalculate state effects
            this.mCachedStateEffects = [];
            }

        return this.mCachedStateEffects;
    }

    static retrieveAll() {
        return gameStates;
    }

    // Helper methods for accessing player data
    getPlayerHand(playerIndex: number): Card[] {
        return this.gsHands[playerIndex] || [];
    }

    getPlayerStacks(playerIndex: number): Stack[] {
        return this.gsStacks[playerIndex] || [];
    }

    getPlayerStack(playerIndex: number, color: CardColor): Stack | null {
        if (!this.gsStacks[playerIndex]) return null;
        return this.gsStacks[playerIndex].find(stack => stack.color === color) || null;
    }

    getPlayerScorePile(playerIndex: number): Card[] {
        return this.gsScorePiles[playerIndex] || [];
    }

    addToPlayerScorePile(playerIndex: number, card: Card): void {
        if (!this.gsScorePiles[playerIndex]) {
            this.gsScorePiles[playerIndex] = [];
        }
        this.gsScorePiles[playerIndex].push(card);
    }

    getPlayerTotalScore(playerIndex: number): number {
        if (!this.gsScorePiles[playerIndex]) return 0;
        return this.gsScorePiles[playerIndex].reduce((sum, card) => sum + card.cAge, 0);
    }

    getPlayerAchievements(playerIndex: number): Card[] {
        return this.gsClaimedAchievements[playerIndex] || [];
    }

    addPlayerAchievement(playerIndex: number, achievement: Card): void {
        if (!this.gsClaimedAchievements[playerIndex]) {
            this.gsClaimedAchievements[playerIndex] = [];
        }
        if (!this.gsClaimedAchievements[playerIndex].find(a => a.cID === achievement.cID)) {
            this.gsClaimedAchievements[playerIndex].push(achievement);
            // Sort by age for regular achievements
            this.gsClaimedAchievements[playerIndex].sort((a, b) => a.cAge - b.cAge);
        }
    }

    getPlayerAchievementCount(playerIndex: number): number {
        return this.gsClaimedAchievements[playerIndex]?.length || 0;
    }

    // Get player count
    getPlayerCount(): number {
        return this.gsConfig.GetPlayers().length;
    }

    // Get player info by index
    getPlayerInfo(playerIndex: number): { userId: number; username: string } | null {
        if (playerIndex < 0 || playerIndex >= this.gsConfig.GetPlayers().length) return null;
        
        return {
            userId: this.gsPlayerIDs[playerIndex],
            username: this.gsPlayerNames[playerIndex]
        };
    }

    // Find player index by userId
    getPlayerIndexByUserId(userId: number): number {
        return this.gsPlayerIDs.indexOf(userId);
    }

    saveGameState() {}
    loadGameState() {}

    private async StartGame() {
        this.gsTimingEngine.StartGame();

        // Loop continuously while the game is running
        while (this.gsStatus !== GameStatus.COMPLETED) {
            this.gsTimingEngine.Update(); // Update the game state
        }
    }

    // async private RunUntilInput() {
    //     do {
    //         while ( this.gsTimingEngine.GetWaitState() == null )
    //         {
    //             this.gsTimingEngine.Update();
    //             if ( this.gsTimingEngine.GetMatchState() ==  GameStatus.COMPLETED )
    //             {
    //                 // Clean up and shutdown the GameState
    //                 return;
    //             }
    //         }
    //     } while ( this.gsTimingEngine.GetWaitState() == null )
    // }
}
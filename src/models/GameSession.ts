
// import { CardSet, Decrees, CardColor, SplayDirection, GameStatus } from "../Types/enums"
import { GameConfig } from "../Models/GameConfig.js";
// import { PlayerInterface } from "./PlayerInterface";
// import { GameHistory } from "./GameHistory";
// import { RulesEngine } from "./RulesEngine";
// import { Card } from "./Card";
// import { Stack } from "./Stack";
// import { RulesInterface } from "./RulesInterface";
// import { StateEffect } from "./StateEffect";
// import { TimingEngine } from "./TimingEngine";
import { Table } from '../Models/Table.js';
import { GameManager } from '../Services/GameManager.js';

export class GameSession {
    private gsGameManager: GameManager;         // Manager of the GameSession instance
    // private gsSeed?: number;          // Seed for random number generation
    accessor gsGameID: string;   // ID of the GameSession instance
    accessor gsName: string;         // Name of the GameSession
    private gsConfig: GameConfig;   // Configuration of the GameSession
//     private gsCardDB: any; // Reference to the CardDatabase instance

//     private gsStatus: GameStatus;     // Current dtatus of the GameSession
    accessor gsTurn: number;           // The current turn
    accessor gsDecidingPlayer: number; // Index of player currently making a decision

//     private gsRules: RulesEngine;
//     private gsTimingEngine: TimingEngine;
//     private gsRulesInterface: RulesInterface;
//     private gsHistory: GameHistory; // Record of all game actions

//     private gsInnovations: Map<string, Map<number, Card[]>>;
//     private gsAchievements: Card[];
//     private gsSpecialAchievements: Map<string, Map<string, Card>>;
//     private gsDecrees: Map<string, Card>;
//     private gsMuseums: Card[];

    // Player properties as arrays
    accessor gsPlayerIDs: number[];
    accessor gsPlayerNames: string[];
//     private gsPlayerInterfaces: PlayerInterface[]; // Interfaces players use to interact with the GameSession
//     private gsHands: Card[][];
//     private gsStacks: Stack[][];
//     private gsScorePiles: Card[][];
//     private gsClaimedAchievements: Card[][];
//     private gsForecasts: Card[][];
//     private gsClaimedDecrees: Card[][];
//     private gsDisplays: Card[];
//     private gsShowcases: Card[][];
//     private gsSafes: Card[][];

//     private gsStateEffectsDirty: boolean;
//     private mCachedStateEffects: StateEffect[];

    constructor(data: {
    //     seed?: number;
        gameManager: GameManager;
        table: Table;
    //     // gameConfig: GameConfig;
    }) {
        // GameSession configuration
        this.gsGameManager = data.gameManager;
    //     this.gsSeed = data.seed;
        this.gsGameID = data.table.tTableID;
        this.gsName = data.table.tName;
        this.gsConfig = new GameConfig({
            expansions: data.table.tExpansions,
            teams: data.table.tTeams,
            parley: data.table.tParley
        });
//         this.gsCardDB = require('./../../dist/models/services/CardDatabase');
        this.gsTurn = 0;
        this.gsDecidingPlayer = data.table.tControllingPlayerID;

        // Initialize ages and achievements 
//         this.gsInnovations = new Map();
//         this.gsAchievements = [];
//         this.gsSpecialAchievements = new Map();
        
        // Initialize player arrays
        this.gsPlayerIDs = data.table.getPlayerIDs();
        this.gsPlayerNames = this.gsPlayerIDs.map(id => this.gsGameManager.getPlayerName(id) || '??????');
//         this.gsHands = [];
//         this.gsStacks = [];
//         this.gsScorePiles = [];
//         this.gsClaimedAchievements = [];
//         this.gsForecasts = [];
//         this.gsClaimedDecrees = [];
//         this.gsDisplays = [];
//         this.gsShowcases = [];
//         this.gsSafes = [];
        
        // Initialize arrays for each player
//         for (let i = 0; i < this.gsConfig.GetPlayers().length; i++) {
//             this.gsHands[i] = [];
//             this.gsStacks[i] = [];
//             this.gsScorePiles[i] = [];
//             this.gsClaimedAchievements[i] = [];
//             this.gsForecasts[i] = [];
//             this.gsClaimedDecrees[i] = [];
//             this.gsDisplays[i] = null;
//             this.gsShowcases[i] = [];
//             this.gsSafes[i] = null;
//         }
    }

//     public GetStatus(): GameStatus {
//         return this.gsStatus;
//     }

    // getDecidingPlayer(): { userID: number; username: string } {
    //     return {
    //         userID: this.userIDs[this.gsDecidingPlayer],
    //         username: this.usernames[this.gsDecidingPlayer]
    //     };
    // }

//     // Setup innovations by loading from DB and shuffling
//     public SetupGame(): void {
//         // Load and setup Cards
//         this.LoadCardsFromDB();
        
//         // Shuffle each age in place
//         this.gsInnovations.forEach((ageMap) => {
//             ageMap.forEach((age) => {
//                 this.ShuffleAge(age);
//             });
//         });

//         // Setup Achievements
//         this.gsInnovations.get(CardSet.BASE).forEach((cards, age, map) => {
//             if (age !== 0 && age !== map.size) this.gsAchievements.push(cards.shift());
//         });

//         // Deal starting hands
//         this.gsHands.forEach((hand) => {
//             hand.push(this.gsInnovations.get(CardSet.BASE).get(1).shift());
//             hand.push(this.gsInnovations.get(CardSet.BASE).get(1).shift());
//         });
//     }

//     // Load ages from CardDatabase into gsInnovations structure
//     private LoadCardsFromDB(): void {
//         this.LoadCardSet(CardSet.BASE);

//         for (const expansion of this.gsConfig.GetExpansions()) {
//             this.LoadCardSet(expansion);
//         }
//     }

//     // Load a specific card set into gsInnovations and gsSpecialAchievements
//     private LoadCardSet(cardSet: CardSet): void {
//         const cards = this.gsCardDB.getCardsBySet(cardSet);
//         if (!cards) return;

//         // Use reduce for functional grouping
//         this.gsInnovations.set(cardSet, cards.reduce((map, card) => {
//             if (card.cAge !== null) {
//                 // Handle Innovations
//                 if (!map.has(card.cAge))
//                     map.set(card.cAge, []);

//                 map.get(card.cAge).push(card);
//             }
//             else {
//                 // Handle Special Achievements, Decrees, and Museums
//                 switch(cardSet) {
//                     case CardSet.FIGURES:
//                         this.gsDecrees.set(card.cName, card);
//                         break;

//                     case CardSet.ARTIFACTS:
//                         this.gsMuseums.push(card);
//                         break;

//                     default:
//                         // Special Achievements
//                         if (!this.gsSpecialAchievements[cardSet])
//                             this.gsSpecialAchievements[cardSet] = new Map<string, Card>();

//                         this.gsSpecialAchievements[cardSet].set(card.cName, card);
//                         break;
//                 }
//             }

//             return map;
//         }, new Map<number, Card[]>()));
//     }
    
//     // Shuffle cards within an age
//     private ShuffleAge(age: Card[]): void {
//         for (let i = age.length - 1; i > 0; i--) {
//             const j = Math.floor(Math.random() * (i + 1));
//             [age[i], age[j]] = [age[j], age[i]];
//         }
//     }

//     // Get the ages map
//     getAges(): Map<string, Map<number, Card[]>> {
//         return this.gsInnovations;
//     }

//     // Accessors for RulesEngine and RulesInterface
//     public get RulesEngine(): RulesEngine {
//         return this.gsRules;
//     }

//     public get RulesInterface(): RulesInterface {
//         return this.gsRulesInterface;
//     }

//     public MarkStateEffectDirty(): void {
//         this.gsStateEffectsDirty = true;
//     }
    
//     public GetStateEffects(): StateEffect[] {
//         if ( this.gsStateEffectsDirty ) {
//             this.gsStateEffectsDirty = false;
            
//             // Recalculate state effects
//             this.mCachedStateEffects = [];
//             }

//         return this.mCachedStateEffects;
//     }

//     // Helper methods for accessing player data
//     getPlayerHand(playerIndex: number): Card[] {
//         return this.gsHands[playerIndex] || [];
//     }

//     getPlayerStacks(playerIndex: number): Stack[] {
//         return this.gsStacks[playerIndex] || [];
//     }

//     getPlayerStack(playerIndex: number, color: CardColor): Stack | null {
//         if (!this.gsStacks[playerIndex]) return null;
//         return this.gsStacks[playerIndex].find(stack => stack.sColor === color) || null;
//     }

//     getPlayerScorePile(playerIndex: number): Card[] {
//         return this.gsScorePiles[playerIndex] || [];
//     }

//     addToPlayerScorePile(playerIndex: number, card: Card): void {
//         if (!this.gsScorePiles[playerIndex]) {
//             this.gsScorePiles[playerIndex] = [];
//         }
//         this.gsScorePiles[playerIndex].push(card);
//     }

//     getPlayerTotalScore(playerIndex: number): number {
//         if (!this.gsScorePiles[playerIndex]) return 0;
//         return this.gsScorePiles[playerIndex].reduce((sum, card) => sum + card.cAge, 0);
//     }

//     getPlayerAchievements(playerIndex: number): Card[] {
//         return this.gsClaimedAchievements[playerIndex] || [];
//     }

//     addPlayerAchievement(playerIndex: number, achievement: Card): void {
//         if (!this.gsClaimedAchievements[playerIndex]) {
//             this.gsClaimedAchievements[playerIndex] = [];
//         }
//         if (!this.gsClaimedAchievements[playerIndex].find(a => a.cID === achievement.cID)) {
//             this.gsClaimedAchievements[playerIndex].push(achievement);
//             // Sort by age for regular achievements
//             this.gsClaimedAchievements[playerIndex].sort((a, b) => a.cAge - b.cAge);
//         }
//     }

//     getPlayerAchievementCount(playerIndex: number): number {
//         return this.gsClaimedAchievements[playerIndex]?.length || 0;
//     }

//     // Get player count
//     getPlayerCount(): number {
//         return this.gsConfig.GetPlayers().length;
//     }

//     // Get player info by index
//     // getPlayerInfo(playerIndex: number): { userID: number; username: string } | null {
//     //     if (playerIndex < 0 || playerIndex >= this.gsConfig.GetPlayers().length) return null;
        
//     //     return {
//     //         userID: this.gsConfig.GetPlayers()[playerIndex],
//     //         username: this.gsPlayerNames[playerIndex]
//     //     };
//     // }

//     // Find player index by userID
//     // getPlayerIndexByuserID(userID: number): number {
//     //     return this.gsPlayerIDs.indexOf(userID);
//     // }

//     saveGameSession() {}
//     loadGameSession() {}

//     // private async StartGame() {
//     //     this.gsTimingEngine.StartGame();

//     //     // Loop continuously while the game is running
//     //     while (this.gsStatus !== GameStatus.COMPLETED) {
//     //         this.gsTimingEngine.Update(); // Update the game state
//     //     }
//     // }

//     // async private RunUntilInput() {
//     //     do {
//     //         while ( this.gsTimingEngine.GetWaitState() == null )
//     //         {
//     //             this.gsTimingEngine.Update();
//     //             if ( this.gsTimingEngine.GetMatchState() ==  GameStatus.COMPLETED )
//     //             {
//     //                 // Clean up and shutdown the GameSession
//     //                 return;
//     //             }
//     //         }
//     //     } while ( this.gsTimingEngine.GetWaitState() == null )
//     // }
}

import { CardSet, BaseSpecialAchievement, EchosSpecialAchievement, CitiesSpecialAchievement, UnseenSpecialAchievement, Decrees, PlayerStatus, CardColor } from "../types/enums"
import { GameConfig } from "./GameConfig";
import { PlayerInterface } from "./PlayerInterface";
import { GameHistory } from "./GameHistory";
import { RulesEngine } from "./RulesEngine";
import { CardDatabase } from "./CardDatabase";
import { Card } from "./Card";
import { Stack } from "./Stack";
import { RulesStateMachine } from "./RulesStateMachine";
import { RulesInterface } from "./RulesInterface";

const gameStates = [];

export class GameState {
    // private GameServer: server; // Server hosting the GameState instance
    private gsInstanceID: number; // ID of the GameState instance
    private gsConfig: GameConfig; // Configuration of the GameState
    private gsPlayerInterfaces: PlayerInterface []; // Interfaces players use to interact with the GameState
    private gsActivePlayer: number; // Index of player taking a turn
    private gsDecidingPlayer: number; // Index of player currently making a decision

    // Player properties as arrays (previously in PlayerState)
    private gsUserIDs: number[];
    private gsUserNames: string[];
    private gsStatuses: PlayerStatus[];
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
    private gsAcheivements: Map<number, Card>;
    private gsSpecialAchievements: Map<string, Map<string, Card>>;
    private gsDecrees: Map<Decrees, Card>;
    private gsMuseums: Card [];

    private gsRules: RulesEngine;
    private gsRulesInterface: RulesInterface;
    private gsCardDatabase: CardDatabase;
    private gsHistory: GameHistory;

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
        const playerCount = data.gameConfig.GetNumberOfPlayers();
        this.gsUserIDs = data.userIds;
        this.gsUserNames = data.usernames;
        this.gsStatuses = [];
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
        for (let i = 0; i < playerCount; i++) {
            this.gsStatuses[i] = PlayerStatus.WAITING;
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

    // getDecidingPlayer(): { userId: number; username: string } {
    //     return {
    //         userId: this.userIds[this.gsDecidingPlayer],
    //         username: this.usernames[this.gsDecidingPlayer]
    //     };
    // }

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
    
    ShuffleAge<T>(array: T[]): T[] {
        const shuffled = [...array]; // Create a copy
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    SetupAges(): void {
        this.LoadAgesFromDB();
        this.gsAges.forEach((ageMap, expansion) => {
            ageMap.forEach((cards, age) => {
                // Shuffle each age deck in place
                const shuffled = this.ShuffleAge(cards);
                ageMap.set(age, shuffled);
            });
        });
    }

    public get RulesInterface(): RulesInterface {
        return this.gsRulesInterface;
    }

    drawCard() {
        // Implementation for drawing a card
    }

    meldCard(cardToMeld: Card) {
        // Find or create the appropriate stack for the card's color
        for (const stack of this.gsStacks[this.gsDecidingPlayer]) {
            if (stack.color === cardToMeld.cColor) {
                stack.meld(cardToMeld);
                RulesStateMachine
                return;
            }
        }
        
        // If no stack exists for this color, create a new one
        if (!stackFound) {
            const newStack = new Stack(cardToMeld.cColor);
            newStack.meld(cardToMeld);
            this.gsStacks[index].push(newStack);
        }
        
        // Remove card from hand if it exists there
        const handIndex = this.gsHands[index].findIndex(c => c.cID === cardToMeld.cID);
        if (handIndex !== -1) {
            this.gsHands[index].splice(handIndex, 1);
        }
    }

    dogmaCard(cardToDogma: Card) {
        // Implementation for dogma action
    }

    achieveCard(cardToAchieve: Card) {
        const playerIndex = this.gsDecidingPlayer;
        
        // Add achievement to player's achievements array
        if (this.gsAcheivements.has(cardToAchieve.cAge)) {
            const achievementCard = this.gsAcheivements.get(cardToAchieve.cAge);
            this.gsClaimedAchievements[playerIndex].push(achievementCard);
            this.gsAcheivements.delete(cardToAchieve.cAge);
        }
    }

    decreeCard(cardToDecree: Card) {
        // Implementation for decree action
    }

    chooseCard(cardChosen: Card) {
        // Implementation for choosing a card
    }

    chooseValue(valueChosen: number) {
        // Implementation for choosing a value
    }

    static retriveAll() {
        return gameStates;
    }

    // Helper methods for accessing player data
    getPlayerHand(playerIndex: number): Card[] {
        return this.gsHands[playerIndex] || [];
    }

    addToPlayerHand(playerIndex: number, card: Card): void {
        if (!this.gsHands[playerIndex]) {
            this.gsHands[playerIndex] = [];
        }
        this.gsHands[playerIndex].push(card);
    }

    removeFromPlayerHand(playerIndex: number, cardID: number): Card | null {
        if (!this.gsHands[playerIndex]) return null;
        
        const index = this.gsHands[playerIndex].findIndex(c => c.cID === cardID);
        if (index === -1) return null;
        
        const [card] = this.gsHands[playerIndex].splice(index, 1);
        return card;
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
        return this.gsConfig.GetNumberOfPlayers();
    }

    // Get player info by index
    getPlayerInfo(playerIndex: number): { userId: number; username: string; status: PlayerStatus } | null {
        if (playerIndex < 0 || playerIndex >= this.gsConfig.GetNumberOfPlayers()) return null;
        
        return {
            userId: this.gsUserIDs[playerIndex],
            username: this.gsUserNames[playerIndex],
            status: this.gsStatuses[playerIndex]
        };
    }

    // Find player index by userId
    getPlayerIndexByUserId(userId: number): number {
        return this.gsUserIDs.indexOf(userId);
    }

    saveGameState() {}
    loadGameState() {}
}
/**
 * GameManager
 * 
 * Central service for managing:
 * - Table registry (lobbies where players gather)
 * - Game registry (active games)
 * - Per-game action queuing (serializes concurrent requests)
 * - Game lifecycle (create, start, end, save/restore)
 */
import chalk from 'chalk';
import fs from 'fs/promises';
import fsSync from 'fs';

import { Table } from '../Models/Table.js';
import { GameSession } from '../Models/GameSession.js';

interface Player {
  userID: number;
  userName: string;
  response: any;
}

export class GameManager {
  private static instance: GameManager;
  private gmPlayers: Player[];
  private gmTables: Table[];
  //private gmTableCounter: number;
  private gmGames: GameSession[];
  private gmGameObjectCounter: number;

  private offensiveFilters: RegExp[];
  private offensiveFiltersPath: string;
  private offensiveFiltersLoaded: Promise<void>;

  private constructor() {
    // Store dependencies (injected models)
    // this.CardDatabase = dependencies.CardDatabase;
    // this.seed
    // this.GameStateClass = dependencies.GameStateClass;
    this.gmPlayers = [];

    // Registries
    this.gmTables = [];        // tableID -> { tableObj, players, status }
    this.gmGames = [];         // gameId -> { gameState, tableID, players, status }

    // Tracking
    //this.gmTableCounter = 0;
    this.gmGameObjectCounter = 0;

    // Offensive content filtering
    this.offensiveFilters = [];
    this.offensiveFiltersPath = `${process.env.FILTERSPATH || './src/Regex/OffensiveContentPatterns.txt'}`;

    // Load offensive filters on initialization (async)
    this.offensiveFiltersLoaded = this.loadOffensiveContentFilters();
  }

  // Get the singleton instance of GameManager
  public static getInstance(): GameManager {
    if (!GameManager.instance) {
      GameManager.instance = new GameManager();
    }

    return GameManager.instance;
  }

  // Utility method for consistent logging
  printGMMessage(message: string) {
    console.log(chalk.green('[GameManager] ') + message);
  }

  //============ OFFENSIVE CONTENT FILTER MANAGEMENT ============
  
  /** 
   * Load offensive filters from file and cache them as RegExp objects
   * Called on GameManager creation and when signaled by admin
   * @returns Promise
   */
  private async loadOffensiveContentFilters(): Promise<void> {
    try {
      if (fsSync.existsSync(this.offensiveFiltersPath)) {
        const fileContent = await fs.readFile(this.offensiveFiltersPath, 'utf8');
        const lines = fileContent.split('\n').filter((line: string) => line.trim() !== '');
        
        this.offensiveFilters = lines.map(l => {
          try {
            return new RegExp(l, 'i'); // Case-insensitive matching
          } catch (error) {
            this.printGMMessage(`Warning: Invalid regex pattern "${l}": ${error}`);
            return null;
          }
        }).filter((regex: RegExp | null) => regex !== null) as RegExp[];
        
        this.printGMMessage(`Loaded ${this.offensiveFilters.length} offensive content filter patterns`);
      } else {
        this.printGMMessage(`Warning: Offensive content filters file not found at ${this.offensiveFiltersPath}`);
        this.offensiveFilters = [];
      }
    } catch (error) {
      this.printGMMessage(`Error loading offensive content filters: ${error}`);
      this.offensiveFilters = [];
    }
  }

  /**
   * Refresh offensive filters cache (called by admin users)
   * @returns Promise with object containing success boolean and message
   */ 
  public async refreshOffensiveContentFilters(): Promise<{ success: boolean; message: string }> {
    try {
      this.offensiveFiltersLoaded = this.loadOffensiveContentFilters();
      await this.offensiveFiltersLoaded;
      return { success: true, message: 'Offensive content filters refreshed successfully' };
    } catch (error) {
      return { success: false, message: `Failed to refresh offensive content filters: ${error}` };
    }
  }

  /**
   * Check if a string contains offensive content using cached regex patterns
   * @param name - String to check
   * @returns Promise with object containing success boolean and message
   */
  public async offensiveNameCheck(name: string): Promise<{ success: boolean; message: string }> {
    try {
      // Wait for offensive filters to be loaded
      await this.offensiveFiltersLoaded;
      
      for (const regex of this.offensiveFilters) {
        if (regex.test(name)) {
          return { success: true, message: `Offensive content detected: ${name}` };
        }
      }
      return { success: false, message: 'No offensive content detected' };
    } catch (error) {
      this.printGMMessage(`Error in offensive content check: ${error}`);
      return { success: false, message: 'Error checking for offensive content' };
    }
  }

  //============ PLAYER MANAGEMENT ============

  /**
   * Register a player upon logging in successfully
   * @param userID - ID of player to register
   * @param userName - name of player to register
   * @param response - name of player to register
   * @returns object containing success boolean and message
   */
  public registerPlayer(userID: number, userName: string, response: any) {
    // Only add if not already registered
    if (this.gmPlayers.findIndex(player => player.userID === userID) === -1) {
      this.gmPlayers.push({ userID, userName, response });
      this.printGMMessage(`Registered player ${userName} (${userID})`);

      return { success: true, message: 'Player registered' };
    }
    return { success: false, message: 'Player already registered' };
  }

  /**
   * Deregister a player upon logging in successfully
   * @param userID - ID of player to deregister
   * @param userName - name of player to deregister
   * @returns object containing success boolean and message
   */
  public deregisterPlayer(userID: number, userName: string) {
    // Only degister if registered
    if (this.gmPlayers.findIndex(player => player.userID === userID) !== -1) {
      this.gmPlayers = this.gmPlayers.filter(player => player.userID !== userID);
      this.printGMMessage(`Deregistered player ${userName} (${userID})`);

      return { success: true, message: 'Player deregistered' };
    }
    return { success: false, message: 'Player ID isn\' registered' };
  }

  /**
   * Gets a player's name given the players ID
   * @param userID - ID of player to deregister
   * @returns string containing the player's name
   */
  public getPlayerName(userID: number): string {
    const player = this.gmPlayers.find(p => p.userID === userID);
    return player ? player.userName : "Unknown";
  }

  //============ TABLE MANAGEMENT ============

  /**
   * Check whether a given string passes offensive content filters
   * @param name - string to be validated 
   * @returns Promise with object containing success boolean and message
   */
  private async validateTableName(name: string): Promise<{ success: boolean; message: string }> {
    // Basic validation: non-empty, max length, allowed characters
    const maxLength = 50;
    const validNameRegex = /^[a-zA-Z0-9 _-]+$/; // Alphanumeric, spaces, underscores, hyphens

    // Remove leading and trailing whitespace and check if there is still a string
    if (!name || name.trim().length === 0) {
      return { success: false, message: 'Table name cannot be empty' };
    }

    // Limit length of table name
    if (name.length > maxLength) {
      return { success: false, message: 'Table name is too long' };
    }

    // check for invalid characters
    if (!validNameRegex.test(name)) {
      return { success: false, message: 'Table name contains invalid characters' };
    }

    // check for duplicate names
    if (this.gmTables.some(table => table.getTableName() === name)) {
      return { success: false, message: 'Table name already exists' };
    }

    // check for offensive content
    const offensiveCheck = await this.offensiveNameCheck(name);
    if (offensiveCheck.success === true) {
      return { success: false, message: offensiveCheck.message };
    }

    return { success: true, message: 'Table name is valid' };
  }

  /**
   * Create a new table in the lobby
   * @param tableName - string the the user wants to name the table
   * @param creatorID - ID of the user creating the table
   * @returns object containing success boolean and message
   */
  public async createTable(tableName: string, creatorID: number) {
    if (this.gmTables.filter(t => t.getPlayerIDs().includes(creatorID)).length >= 3) {
      return { success: false, message: 'You are already seated at 3 tables. Please leave a table before creating a new one.' };
    }

    const validation = await this.validateTableName(tableName);
    if (validation.success === false) {
      return { success: false, message: validation.message };
    }

    // Synchronous Double-Check
    // We are now back on the main thread. Check one last time before mutating state.
    if (this.gmTables.some(table => table.getTableName() === tableName)) {
      return { success: false, message: 'Table name already exists' };
    }
    
    const newTable = new Table(crypto.randomUUID(), tableName, creatorID);

    // Creator automatically joins the table
    newTable.joinTable(creatorID, this.getPlayerName(creatorID));

    // Register the new table
    this.gmTables.push(newTable);
    this.printGMMessage(`Created table ${tableName} (ID: ${newTable.getTableID()})`);

    // Send table creation event to all connected players
    const tableData = {
      action: 'add',
      table: {
        tableID: newTable.getTableID(),
        tableName: newTable.getTableName(),
        maxSeats: newTable.getMaxSeats(),
        currentPlayerCount: newTable.getPlayerCount(),
        currentPlayerIDs: newTable.getPlayerIDs()
      }
    };
    
    this.gmPlayers.forEach(player => {
      this.printGMMessage(`Sending table creation event to player ${player.userID}`);
      player.response.write(`data: ${JSON.stringify(tableData)}\n\n`);
    });

    return { success: true, table: tableData.table };
  }

  /**
   * Delete a table
   * @param tableID - ID of the table to delete
   * @returns object containing success boolean and message
   */
  public deleteTable(tableID: string, requesterID: number): { success: boolean; message: string } {
    const table = this.gmTables.find(t => t.getTableID() === tableID);
    const user = this.gmPlayers.find(p => p.userID === requesterID);
    
    if (!table || !user) {
      return { success: false, message: 'Table not found or user not registered' };
    }
    
    if (table.getControllerID() !== requesterID) {
      return { success: false, message: 'User doesn\'t have permission to delete table' };
    }

    // Send table deletion event to all connected players
    const tableData = {
      action: 'remove',
      table: {
        tableID: tableID
      }
    };
    
    this.gmPlayers.forEach(player => {
      this.printGMMessage(`Sending table deletion event to player ${player.userID}`);
      player.response.write(`data: ${JSON.stringify(tableData)}\n\n`);
    });

    // Remove the table
    this.gmTables = this.gmTables.filter( t => t.getTableID() !== tableID );
    this.printGMMessage(`Deleted table ${tableID}`);

    return { success: true, message: 'Table deleted' };
  }

  /**
   * List all open tables (not started)
   * @returns {array} Array of table summaries
   */
  public listTables() {
    return this.gmTables.map(table => ({
      tableID: table.getTableID(),
      tableName: table.getTableName(),
      // Add any other properties you need
      maxSeats: table.getMaxSeats(),
      currentPlayerCount: table.getPlayerCount(),
      currentPlayerIDs: table.getPlayerIDs()
    }));
  };

  /**
   * Join an existing table
   * @param {string} tableID
   * @param {number} userID
   * @returns {object} { success: bool, message: string }
   */
  public joinTable(tableID: string, userID: number) {
    const table = this.gmTables.find(t => t.getTableID() === tableID);
    const user = this.gmPlayers.find(p => p.userID === userID);
    
    if (!table || !user) {
      return { success: false, message: 'Table not found or user not registered' };
    }

    if (table.getPlayerIDs().some(p => p === userID)) {
      return { success: false, message: 'You are already seated at this table' };
    }

    if (table.getPlayerCount() == table.getMaxSeats()) {
      return { success: false, message: 'Table is full' };
    }

    table.joinTable(userID, user.userName);

    this.printGMMessage(`${user.userName} joined table ${tableID}`);

    let tableData, tableName = table.getTableName();

    if (table.getPlayerCount() === table.getMaxSeats()) {
      tableData = {
        action: 'remove',
        table: { tableID: tableID }
      };

      // Remove the table
      this.gmTables = this.gmTables.filter( t => t.getTableID() !== tableID )
    }
    else {
      tableData = {
        action: 'update',
        table: {
          tableID: table.getTableID(),
          tableName: table.getTableName(),
          maxSeats: table.getMaxSeats(),
          currentPlayerCount: table.getPlayerCount(),
          currentPlayerIDs: table.getPlayerIDs()
        }
      };
    }
    
    this.gmPlayers.forEach(player => {
      this.printGMMessage(`Sending table update event to player ${player.userID}`);
      player.response.write(`data: ${JSON.stringify(tableData)}\n\n`);
    });
    return { success: true, message: 'Joined table', tableName: tableName };
  }

  /**
   * Leave a table
   * @param {string} tableID
   * @param {number} userID
   * @returns {object} { success: bool, message: string }
   */
  public leaveTable(tableID: string, userID: number) {
    const table = this.gmTables.find(t => t.getTableID() === tableID);
    const user = this.gmPlayers.find(p => p.userID === userID);
    
    if (!table || !user) {
      return { success: false, message: 'Table not found or user not registered' };
    }

    if (!table.getPlayerIDs().some(p => p === userID)) {
      return { success: false, message: 'You aren\'t seated at this table' };
    }

    table.leaveTable(userID);

    this.printGMMessage(`${user.userName} left table ${tableID}`);

    let tableData, tableName = table.getTableName();

    if (table.getPlayerCount() === 0) {
      tableData = {
        action: 'remove',
        table: { tableID: tableID }
      };

      // Remove the table
      this.gmTables = this.gmTables.filter( t => t.getTableID() !== tableID )
    }
    else {
      tableData = {
        action: 'update',
        table: {
          tableID: table.getTableID(),
          tableName: table.getTableName(),
          maxSeats: table.getMaxSeats(),
          currentPlayerCount: table.getPlayerCount(),
          currentPlayerIDs: table.getPlayerIDs()
        }
      };
    }

    // Send update or removal event to all connected players
    this.gmPlayers.forEach(player => {
      this.printGMMessage(`Sending table event to player ${player.userID}`);
      player.response.write(`data: ${JSON.stringify(tableData)}\n\n`);
    });

    return { success: true, message: 'Left table', tableName: tableName };
  }

  //============ GAME MANAGEMENT ============

//   /**
//    * Start a game from a table
//    * @param {string} tableID
//    * @param {number} initiatoruserID - User initiating start (must be creator)
//    * @returns {object} { success: bool, gameId?: string, message: string }
//    */
//   startGame(tableID, initiatoruserID) {
//     const table = this.tables.get(tableID);
//     if (!table) {
//       return { success: false, message: 'Table not found' };
//     }

//     if (initiatoruserID !== table.creatoruserID) {
//       return { success: false, message: 'Only the table creator can start the game' };
//     }

//     if (table.players.length < 2) {
//       return { success: false, message: 'Need at least 2 players to start a game' };
//     }

//     if (table.status !== 'waiting') {
//       return { success: false, message: 'Game has already started' };
//     }

//     // Mark table as starting
//     table.status = 'started';

//     try {
//       // Create GameState instance
//       const gameId = `game_${this.gameCounter++}_${Date.now()}`;
//       const gameState = new this.GameStateClass({
//         instanceID: this.gameCounter,
//         gameConfig: table.gameConfig,
//       });

//       // Setup and initialize the game
//       gameState.SetupGame();

//       // Register game
//       this.games.set(gameId, {
//         gameId,
//         gameState,
//         tableID,
//         players: table.players.map(p => ({ userID: p.userID, username: p.username })),
//         status: 'active', // active | paused | completed
//         createdAt: new Date(),
//         currentTurn: 0,
//         decidingPlayer: 0, // index
//       });

//       // Initialize action queue for this game
//       this.actionQueues.set(gameId, Promise.resolve());

//       console.log(`[GameManager] Started game ${gameId} from table ${tableID}`);
//       return { success: true, gameId, message: 'Game started' };
//     } catch (error) {
//       console.error(`[GameManager] Error starting game:`, error);
//       table.status = 'waiting'; // Revert
//       return { success: false, message: `Failed to start game: ${error.message}` };
//     }
//   }

  /**
   * List all open tables (not started)
   * @returns {array} Array of table summaries
   */
  public listGames() {
    return this.gmGames.map(g => ({
      // tableID: g.gsInstanceID,
      // tableName: g.gsName
    }));
  }
}
//   /**
//    * Get game details (snapshot of current state)
//    * @param {string} gameId
//    * @returns {object|null} Game data or null
//    */
//   getGame(gameId) {
//     return this.games.get(gameId) || null;
//   }

//   /**
//    * Get game state for a specific player (filtered view)
//    * @param {string} gameId
//    * @param {number} userID
//    * @returns {object|null} Sanitized game state for client
//    */
//   getGameState(gameId, userID) {
//     const game = this.games.get(gameId);
//     if (!game) return null;

//     // Find player index
//     const playerIndex = game.players.findIndex(p => p.userID === userID);
//     if (playerIndex === -1) return null; // Not a player in this game

//     // Return sanitized state (don't expose opponent hands, etc.)
//     return {
//       gameId,
//       status: game.status,
//       currentTurn: game.currentTurn,
//       decidingPlayer: game.decidingPlayer,
//       decidingPlayerName: game.players[game.decidingPlayer]?.username,
//       playerIndex,
//       players: game.players,
//       playerCount: game.players.length,
//       // Can add more filtered data here as needed
//     };
//   }

//   /**
//    * ============ ACTION QUEUEING & EXECUTION ============
//    */

//   /**
//    * Enqueue an action for a game (serialized execution)
//    * @param {string} gameId
//    * @param {number} userID - User performing the action
//    * @param {string} action - Action name (e.g., 'play-card', 'end-turn')
//    * @param {object} payload - Action-specific data
//    * @returns {Promise<object>} { success: bool, result?: any, message: string }
//    */
//   async enqueueAction(gameId, userID, action, payload = {}) {
//     const game = this.games.get(gameId);
//     if (!game) {
//       return { success: false, message: 'Game not found' };
//     }

//     const playerIndex = game.players.findIndex(p => p.userID === userID);
//     if (playerIndex === -1) {
//       return { success: false, message: 'You are not a player in this game' };
//     }

//     // Check if it's this player's turn (if applicable for the action)
//     const turnBasedActions = ['draw', 'meld', 'dogma', 'achieve', 'decree'];
//     const choiceActions = ['choose', 'choosePlayer', 'chooseCards', 'chooseValue', 'chooseColor'];
    
//     if (turnBasedActions.includes(action)) {
//       if (game.decidingPlayer !== playerIndex) {
//         return { success: false, message: 'It is not your turn' };
//       }
//     }
    
//     // Choice actions may have different validation rules based on game state
//     // TODO: Add validation for choice actions based on pending choices in game state

//     // Queue the action
//     const currentQueue = this.actionQueues.get(gameId) || Promise.resolve();
//     const newQueuePromise = currentQueue.then(() =>
//       this._executeAction(gameId, userID, action, payload)
//     );
//     this.actionQueues.set(gameId, newQueuePromise);

//     return newQueuePromise;
//   }

//       /**
//    * Internal: execute an action (runs serially per game)
//    * @private
//    */
//   async _executeAction(gameId, userID, action, payload) {
//     try {
//       const game = this.games.get(gameId);
//       if (!game) {
//         return { success: false, message: 'Game not found' };
//       }

//       const playerIndex = game.players.findIndex(p => p.userID === userID);
//       const gameState = game.gameState;

//       // Create PlayerInterface instance for this player
//       const PlayerInterface = require('../models/PlayerInterface').PlayerInterface;
//       const playerInterface = new PlayerInterface({
//         playerID: playerIndex,
//         gameState: gameState
//       });

//       // Dispatch action to appropriate PlayerInterface method
//       let result;
//       try {
//         switch (action) {
//           case 'draw':
//             playerInterface.drawCard();
//             result = { success: true, message: 'Card drawn' };
//             break;

//           case 'meld':
//             const { cardId: meldCardId, location } = payload;
//             // TODO: Get card object from gameState and target location
//             // const card = gameState.getCardById(meldCardId);
//             // const targetLocation = location === 'board' ? gameState.getPlayerBoard(playerIndex) : gameState.getPlayerStack(playerIndex);
//             // playerInterface.meldCard(card, targetLocation);
//             result = { success: true, message: 'Card melded' };
//             break;

//           case 'dogma':
//             const { cardId: dogmaCardId } = payload;
//             // TODO: Get card object from gameState
//             // const dogmaCard = gameState.getCardById(dogmaCardId);
//             // playerInterface.dogmaCard(dogmaCard);
//             result = { success: true, message: 'Dogma executed' };
//             break;

//           case 'achieve':
//             const { cardId: achieveCardId } = payload;
//             // TODO: Get card object from gameState
//             // const achieveCard = gameState.getCardById(achieveCardId);
//             // playerInterface.achieveCard(achieveCard);
//             result = { success: true, message: 'Achievement claimed' };
//             break;

//           case 'choose':
//             const { choice } = payload;
//             playerInterface.choose();
//             result = { success: true, message: 'Choice made' };
//             break;

//           case 'choosePlayer':
//             const { playerId } = payload;
//             playerInterface.choosePlayer();
//             result = { success: true, message: 'Player chosen' };
//             break;

//           case 'chooseCards':
//             const { cardIds } = payload;
//             // TODO: Convert cardIds to Card objects
//             // const cards = cardIds.map(id => gameState.getCardById(id));
//             // playerInterface.chooseCards(cards);
//             result = { success: true, message: 'Cards chosen' };
//             break;

//           case 'chooseValue':
//             const { value } = payload;
//             playerInterface.chooseValue(value);
//             result = { success: true, message: 'Value chosen' };
//             break;

//           case 'chooseColor':
//             const { color } = payload;
//             playerInterface.chooseColor();
//             result = { success: true, message: 'Color chosen' };
//             break;

//           case 'decree':
//             const { cardId: decreeCardId } = payload;
//             // TODO: Get card object from gameState
//             // const decreeCard = gameState.getCardById(decreeCardId);
//             // playerInterface.decreeCard(decreeCard);
//             result = { success: true, message: 'Decree executed' };
//             break;

//           default:
//             result = { success: false, message: `Unknown action: ${action}` };
//         }

//         // Update turn if action completes a turn
//         if (result.success && ['dogma', 'achieve', 'decree'].includes(action)) {
//           game.decidingPlayer = (game.decidingPlayer + 1) % game.players.length;
//           game.currentTurn += 1;
//         }

//       } catch (error) {
//         console.error(`[GameManager] Error in PlayerInterface method:`, error);
//         result = { success: false, message: `Action failed: ${error.message}` };
//       }

//       // Mark state as dirty if action succeeded
//       if (result.success) {
//         gameState.MarkStateEffectDirty();
//       }

//       return result;
//     } catch (error) {
//       console.error(`[GameManager] Error executing action ${action}:`, error);
//       return { success: false, message: `Action failed: ${error.message}` };
//     }
//   }

//   /**
//    * ============ PERSISTENCE ============
//    */

//   /**
//    * Save game state to database
//    * @param {string} gameId
//    * @returns {Promise<object>} { success: bool, message: string }
//    */
//   async saveGame(gameId) {
//     const game = this.games.get(gameId);
//     if (!game) {
//       return { success: false, message: 'Game not found' };
//     }

//     try {
//       // TODO: Serialize gameState and save to DB
//       console.log(`[GameManager] Saved game ${gameId}`);
//       return { success: true, message: 'Game saved' };
//     } catch (error) {
//       console.error(`[GameManager] Error saving game:`, error);
//       return { success: false, message: `Failed to save game: ${error.message}` };
//     }
//   }

//   /**
//    * Restore game state from database
//    * @param {string} gameId
//    * @returns {Promise<object>} { success: bool, message: string }
//    */
//   async restoreGame(gameId) {
//     try {
//       // TODO: Load game snapshot from DB and restore
//       console.log(`[GameManager] Restored game ${gameId}`);
//       return { success: true, message: 'Game restored' };
//     } catch (error) {
//       console.error(`[GameManager] Error restoring game:`, error);
//       return { success: false, message: `Failed to restore game: ${error.message}` };
//     }
//   }

//   /**
//    * ============ CLEANUP ============
//    */

//   /**
//    * End a game and optionally save it
//    * @param {string} gameId
//    * @param {boolean} shouldSave - Whether to persist to DB
//    * @returns {Promise<object>} { success: bool, message: string }
//    */
//   async endGame(gameId, shouldSave = true) {
//     const game = this.games.get(gameId);
//     if (!game) {
//       return { success: false, message: 'Game not found' };
//     }

//     try {
//       if (shouldSave) {
//         await this.saveGame(gameId);
//       }

//       game.status = 'completed';
      
//       // Clean up action queue after a delay to avoid losing in-flight requests
//       setTimeout(() => {
//         this.actionQueues.delete(gameId);
//       }, 5000);

//       console.log(`[GameManager] Ended game ${gameId}`);
//       return { success: true, message: 'Game ended' };
//     } catch (error) {
//       console.error(`[GameManager] Error ending game:`, error);
//       return { success: false, message: `Failed to end game: ${error.message}` };
//     }
//   }

//   /**
//    * Get all active games (for debugging/monitoring)
//    * @returns {array}
//    */
//   getActiveGames() {
//     const active = [];
//     for (const [gameId, game] of this.games) {
//       if (game.status !== 'completed') {
//         active.push({
//           gameId,
//           status: game.status,
//           playerCount: game.players.length,
//           currentTurn: game.currentTurn,
//           createdAt: game.createdAt,
//         });
//       }
//     }
//     return active;
//   }
//}
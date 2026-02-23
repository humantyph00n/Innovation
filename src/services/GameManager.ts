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
  private gmPlayers: Map<number, Player>;
  private gmTables: Map<string, Table>;
  private gmGames: Map<string, GameSession>;

  private offensiveFilters: RegExp[];
  private offensiveFiltersPath: string;
  private offensiveFiltersLoaded: Promise<void>;

  private constructor() {
    // this.CardDatabase = dependencies.CardDatabase;
    // this.seed
    // this.GameStateClass = dependencies.GameStateClass;
    this.gmPlayers = new Map();

    // Registries
    this.gmTables = new Map();      // tableID -> { tableObj, players, status }
    this.gmGames = new Map();       // gameID -> { gameState, tableID, players, status }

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
   * @param response - http response of player
   * @returns object containing success boolean and message
   */
  public registerPlayer(userID: number, userName: string, response: any): { success: boolean; message: string } {
    // If player already registered, force deregister the old connection
    if (this.gmPlayers.has(userID)) {
      const existingPlayer = this.gmPlayers.get(userID);
      this.printGMMessage(`Force closing existing connection for ${userName} (${userID})`);

      try {
        existingPlayer?.response.end(); // Close old connection
      } catch (error) {
        this.printGMMessage(`Error closing connection to ${userName} (${userID})`);
      }

      this.gmPlayers.delete(userID);
      this.printGMMessage(`Replacing existing connection for ${userName} (${userID})`);
    }

    this.gmPlayers.set(userID, { userID, userName, response });
    this.printGMMessage(`Registered player ${userName} (${userID})`);
    return { success: true, message: 'Player registered' };
  }

  /**
   * Deregister a player upon logging in successfully
   * @param userID - ID of player to deregister
   * @param userName - name of player to deregister
   * @returns object containing success boolean and message
   */
  public deregisterPlayer(userID: number, userName: string): { success: boolean; message: string } {
    // Only degister if registered
    if (this.gmPlayers.has(userID)) {
      this.gmPlayers.delete(userID);
      this.printGMMessage(`Deregistered player ${userName} (${userID})`);

      return { success: true, message: 'Player deregistered' };
    }
    return { success: false, message: 'PlayerID isn\' registered' };
  }

  /**
   * Get the name of a player
   * @param userID - ID of player to get name for
   * @returns name of player or 'Unknown' if not found
   */
  public getPlayerName(userID: number): string | undefined {
    return this.gmPlayers.get(userID)?.userName;
  }

  /**
   * 
   * @param player 
   * @param data 
   * @returns 
   */
  private writeToPlayer(player: Player, data: any): boolean {
    if (!player || (player.response && player.response.writableEnded)) {
      // Clean up dead connection
      if (player) {
        this.deregisterPlayer(player.userID, player.userName);
      }
      return false;
    }

    try {
      player.response.write(`data: ${JSON.stringify(data)}\n\n`);
      return true;
    } catch (error) {
      this.printGMMessage(`Failed to send to ${player.userName}`);
      this.deregisterPlayer(player.userID, player.userName);
      return false;
    }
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

    // check for duplicate names in tables
    for (const [, value] of this.gmTables) {
      if (value.tName === name)
        return { success: false, message: 'Table name already exists' };
    }

    // check for duplicate names in games
    for (const [, value] of this.gmGames) {
      if (value.gsName === name)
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
  public async createTable(tableName: string, creatorID: number): Promise<{ success: boolean; message: string; table?: any }> {
    // Check if creater is registered
    if (!this.gmPlayers.has(creatorID)) {
      return { success: false, message: 'Player isn\'t registered' };
    }
    
    // Check how many games and tables the creator is playing or seated
    if (Array.from(this.gmTables.values())
      .filter(t => t.getPlayerIDs().includes(creatorID)).length >= 3 ) {
      return { success: false, message: 'You are already seated at 3 tables. Please leave a table before creating a new one.' };
    }

    // Check the submitted name for the table
    const validation = await this.validateTableName(tableName);
    if (validation.success === false) {
      return { success: false, message: validation.message };
    }

    // Synchronous Double-Check
    // We are now back on the main thread. Check one last time before mutating state.
    if (Array.from(this.gmTables.values()).some(t => t.tName === tableName)) {
      return { success: false, message: 'Table name already exists' };
    }
    
    // Assign the table a random UUID and submitted name
    const newTable = new Table(crypto.randomUUID(), tableName);

    // Creator automatically joins the table
    newTable.joinTable(creatorID);

    // Register the new table
    this.gmTables.set(newTable.tTableID, newTable);
    this.printGMMessage(`Created table ${tableName} (ID: ${newTable.tTableID})`);

    // Send table creation event to all connected players
    const tableData = {
      type: 'table',
      action: 'add',
      table: {
        tableID: newTable.tTableID,
        tableName: newTable.tName,
        maxSeats: newTable.getMaxSeats(),
        currentPlayerCount: newTable.getPlayerCount(),
        currentPlayerIDs: newTable.getPlayerIDs()
      }
    };
    
    this.gmPlayers.forEach(p => {
      this.printGMMessage(`Sending table creation event to player ${p.userName} (${p.userID})`);
      this.writeToPlayer( p, tableData );
    });

    return { success: true, message: 'Table created', table: tableData.table };
  }

  /**
   * Delete a table
   * @param tableID - ID of the table to delete
   * @returns object containing success boolean and message
   */
  public deleteTable(tableID: string, requesterID: number): { success: boolean; message: string } {
    const table = Array.from(this.gmTables.values()).find(t => t.tTableID === tableID);
    const user = Array.from(this.gmPlayers.values()).find(p => p.userID === requesterID);
    
    if (!table || !user) {
      return { success: false, message: 'Table not found or user not registered' };
    }
    
    if (table.tControllingPlayerID !== requesterID) {
      return { success: false, message: 'User doesn\'t have permission to delete table' };
    }

    // Remove the table
    this.gmTables.delete( tableID );
    this.printGMMessage(`Deleted table ${tableID}`);

    // Send table deletion event to all connected players
    const tableData = {
      type: 'table',
      action: 'remove',
      table: {
        tableID: tableID
      }
    };
    
    this.gmPlayers.forEach(p => {
      this.printGMMessage(`Sending table deletion event to player ${p.userID}`);
      this.writeToPlayer( p, tableData );
    });

    return { success: true, message: 'Table deleted' };
  }

  /**
   * List all open tables (not started)
   * @returns {array} Array of table summaries
   */
  public getTables(): any[] {
    return Array.from(this.gmTables.values()).map(t => ({
      tableID: t.tTableID,
      tableName: t.tName,
      // Add any other properties you need
      maxSeats: t.getMaxSeats(),
      currentPlayerCount: t.getPlayerCount(),
      currentPlayerIDs: t.getPlayerIDs()
    }));
  };

  /**
   * Join an existing table
   * @param {string} tableID
   * @param {number} userID
   * @returns {object} { success: bool, message: string }
   */
  public joinTable(tableID: string, userID: number): { success: boolean; message: string } {
    const table = Array.from(this.gmTables.values()).find(t => t.tTableID === tableID);
    const user = Array.from(this.gmPlayers.values()).find(p => p.userID === userID);
    
    if (!table || !user) {
      return { success: false, message: 'Table not found or user not registered' };
    }

    if (table.getPlayerIDs().some(p => p === userID)) {
      return { success: false, message: 'You are already seated at this table' };
    }

    if (table.getPlayerCount() == table.getMaxSeats()) {
      return { success: false, message: 'Table is full' };
    }

    table.joinTable(userID);

    this.printGMMessage(`${user.userName} joined table ${tableID}`);

    const tableData = {
      type: 'table',
      action: 'update',
      table: {
        tableID: table.tTableID,
        tableName: table.tName,
        maxSeats: table.getMaxSeats(),
        currentPlayerCount: table.getPlayerCount(),
        currentPlayerIDs: table.getPlayerIDs()
      }
    };

    // Send update event to all connected players
    this.gmPlayers.forEach(p => {
      this.printGMMessage(`Sending table event to player ${p.userID}`);
      this.writeToPlayer( p, tableData );
    });

    return { success: true, message: `Joined table ${table.tName}` };
  }

  /**
   * Leave a table
   * @param {string} tableID
   * @param {number} userID
   * @returns {object} { success: bool, message: string }
   */
  public leaveTable(tableID: string, userID: number): { success: boolean; message: string } {
    const table = Array.from(this.gmTables.values()).find(t => t.tTableID === tableID);
    const user = Array.from(this.gmPlayers.values()).find(p => p.userID === userID);

    if (!table || !user) {
      return { success: false, message: 'Table not found or user not registered' };
    }

    if (!table.getPlayerIDs().some(p => p === userID)) {
      return { success: false, message: 'You aren\'t seated at this table' };
    }

    table.leaveTable(userID);

    this.printGMMessage(`${user.userName} left table ${tableID}`);

    let tableData, tableName = table.tName;

    if (table.getPlayerCount() === 0) {
      tableData = {
        type: 'table',
        action: 'remove',
        table: { tableID: tableID }
      };

      // Remove the table
      this.gmTables.delete(tableID)
    }
    else {
      tableData = {
        type: 'table',
        action: 'update',
        table: {
          tableID: table.tTableID,
          tableName: table.tName,
          maxSeats: table.getMaxSeats(),
          currentPlayerCount: table.getPlayerCount(),
          currentPlayerIDs: table.getPlayerIDs()
        }
      };
    }

    // Send update or removal event to all connected players
    this.gmPlayers.forEach(p => {
      this.printGMMessage(`Sending table event to player ${p.userID}`);
      this.writeToPlayer( p, tableData );
    });

    return { success: true, message: `Left table ${tableName}` };
  }

  //============ GAME MANAGEMENT ============

  /**
   * Start a game from a table
   * @param {string} gameID
   * @param {string} gameName - Name of the new GameSession
   * @returns {object} { success: bool, message: string }
   */
  public startGame(tableID: string, playerID: number): { success: boolean; message: string; game?: any } {
    const table = this.gmTables.get(tableID);

    if (!table) {
      return { success: false, message: 'Table doesn\'t exist.  Cannot start game.' };
    }

    if (table.tControllingPlayerID !== playerID) {
      return { success: false, message: `${this.gmPlayers.get(playerID)?.userName} isn't controlling player.  Cannot start game.` };
    }

    const newGame = new GameSession({ gameManager: this, table: table })
    
    this.gmGames.set(tableID, newGame);
    this.printGMMessage(`Started game ${newGame.gsName} (ID: ${tableID})`);

    // Send game start event to all seated players
    const gameData = {
      type: 'game',
      action: 'start',
      game: {
        gameID: tableID,
        gameName: newGame.gsName,
        currentPlayerIDs: table.getPlayerIDs()
      }
    };

    table.getPlayerIDs().forEach( pID => {
      const player = this.gmPlayers.get(pID);
      this.printGMMessage(`Sending game start event to player ${player!.userName} (${pID})`);
      this.writeToPlayer( player!, gameData );
    });

    // Remove the table
    this.gmTables.delete( tableID );
    this.printGMMessage(`Deleted table ${tableID}`);

    // Send table deletion event to all connected players
    const tableData = {
      type: 'table',
      action: 'remove',
      table: {
        tableID: tableID
      }
    };
    
    this.gmPlayers.forEach(p => {
      this.printGMMessage(`Sending table deletion event to player ${p.userID}`);
      this.writeToPlayer( p, tableData );
    });

    return { success: true, message: 'Game started', game: newGame };
  }

  /**
   * List games for a specific user
   * @param userID - ID of the user to filter games for
   * @returns {array} Array of game summaries where the user is a player
   */
  public getGames(userID: number): any[] {
    return Array.from(this.gmGames.values())
      .filter(g => g.gsPlayerIDs.includes(userID))
      .map(g => ({
        gameID: g.gsGameID,
        gameName: g.gsName,
        currentPlayerIDs: g.gsPlayerIDs
      }));
  }

  /**
   * Get game details (snapshot of current state)
   * @param {string} gameID
   * @returns {GameSession|null} GameSession object or null
   */
  public getGame(gameID: string): GameSession | undefined {
    const game = this.gmGames.get(gameID);

    return game;
  }
}
//   /**
//    * Get game state for a specific player (filtered view)
//    * @param {string} gameID
//    * @param {number} userID
//    * @returns {object|null} Sanitized game state for client
//    */
//   getGameState(gameID, userID) {
//     const game = this.games.get(gameID);
//     if (!game) return null;

//     // Find player index
//     const playerIndex = game.players.findIndex(p => p.userID === userID);
//     if (playerIndex === -1) return null; // Not a player in this game

//     // Return sanitized state (don't expose opponent hands, etc.)
//     return {
//       gameID,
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
//    * @param {string} gameID
//    * @param {number} userID - User performing the action
//    * @param {string} action - Action name (e.g., 'play-card', 'end-turn')
//    * @param {object} payload - Action-specific data
//    * @returns {Promise<object>} { success: bool, result?: any, message: string }
//    */
//   async enqueueAction(gameID, userID, action, payload = {}) {
//     const game = this.games.get(gameID);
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
//     const currentQueue = this.actionQueues.get(gameID) || Promise.resolve();
//     const newQueuePromise = currentQueue.then(() =>
//       this._executeAction(gameID, userID, action, payload)
//     );
//     this.actionQueues.set(gameID, newQueuePromise);

//     return newQueuePromise;
//   }

//       /**
//    * Internal: execute an action (runs serially per game)
//    * @private
//    */
//   async _executeAction(gameID, userID, action, payload) {
//     try {
//       const game = this.games.get(gameID);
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
//    * @param {string} gameID
//    * @returns {Promise<object>} { success: bool, message: string }
//    */
//   async saveGame(gameID) {
//     const game = this.games.get(gameID);
//     if (!game) {
//       return { success: false, message: 'Game not found' };
//     }

//     try {
//       // TODO: Serialize gameState and save to DB
//       console.log(`[GameManager] Saved game ${gameID}`);
//       return { success: true, message: 'Game saved' };
//     } catch (error) {
//       console.error(`[GameManager] Error saving game:`, error);
//       return { success: false, message: `Failed to save game: ${error.message}` };
//     }
//   }

//   /**
//    * Restore game state from database
//    * @param {string} gameID
//    * @returns {Promise<object>} { success: bool, message: string }
//    */
//   async restoreGame(gameID) {
//     try {
//       // TODO: Load game snapshot from DB and restore
//       console.log(`[GameManager] Restored game ${gameID}`);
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
//    * @param {string} gameID
//    * @param {boolean} shouldSave - Whether to persist to DB
//    * @returns {Promise<object>} { success: bool, message: string }
//    */
//   async endGame(gameID, shouldSave = true) {
//     const game = this.games.get(gameID);
//     if (!game) {
//       return { success: false, message: 'Game not found' };
//     }

//     try {
//       if (shouldSave) {
//         await this.saveGame(gameID);
//       }

//       game.status = 'completed';
      
//       // Clean up action queue after a delay to avoid losing in-flight requests
//       setTimeout(() => {
//         this.actionQueues.delete(gameID);
//       }, 5000);

//       console.log(`[GameManager] Ended game ${gameID}`);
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
//     for (const [gameID, game] of this.games) {
//       if (game.status !== 'completed') {
//         active.push({
//           gameID,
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
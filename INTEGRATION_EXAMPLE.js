/**
 * INTEGRATION EXAMPLE
 * 
 * This file shows how to integrate GameManager with Express server,
 * demonstrating the complete flow from server startup through game actions.
 * 
 * This is a reference; the actual server.js already has the basic setup.
 */

// ============ SERVER INITIALIZATION ============

const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const MongoStore = require('connect-mongo');
const path = require('path');
require('dotenv').config();

// Import route handlers
const authRouter = require('./routes/auth');
const tablesRouter = require('./routes/tables');
const gamesRouter = require('./routes/games');
const gameActionRouter = require('./routes/gameAction');

// Import GameManager service
const { GameManager } = require('../../src/services/GameManager');

// Create Express app
const app = express();
const PORT = process.env.PORT || 30128;

// ============ MIDDLEWARE SETUP ============

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (public HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));

// ============ DATABASE CONNECTION ============

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// ============ SESSION CONFIGURATION ============

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    touchAfter: 24 * 3600, // Lazy session updates
  }),
  cookie: {
    httpOnly: true,        // Prevent XSS
    sameSite: 'strict',    // Prevent CSRF
    maxAge: 1000 * 60 * 60 * 24, // 24 hours
  },
}));

// ============ GAMEMANAGER INITIALIZATION ============

// Instantiate GameManager with dependencies
const gameManager = new GameManager({
  CardDatabase: require('../../src/models/CardDatabase').CardDatabase.getInstance(),
  GameStateClass: require('../../src/models/GameState').GameState,
});

// Make available to all routes via app.locals
app.locals.gameManager = gameManager;

console.log('[Server] GameManager initialized and registered');

// ============ ROUTE MOUNTING ============

// Mount all route handlers under /api
app.use('/api/auth', authRouter);
app.use('/api/tables', tablesRouter);
app.use('/api/games', gamesRouter);
app.use('/api/game', gameActionRouter);

// ============ STATIC PAGES ============

// Root route - redirect to login or lobby based on session
app.get('/', (req, res) => {
  if (req.session.userId) {
    res.sendFile(path.join(__dirname, 'public', 'lobby.html'));
  } else {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
  }
});

// ============ ERROR HANDLING ============

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// ============ CLEANUP & MONITORING ============

// Periodically clean up inactive games (optional)
const GAME_INACTIVE_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours

setInterval(() => {
  const now = Date.now();
  for (const [gameId, game] of gameManager.games) {
    const age = now - game.createdAt;
    if (age > GAME_INACTIVE_TIMEOUT) {
      console.log(`[Cleanup] Removing inactive game: ${gameId}`);
      gameManager.endGame(gameId, true);
    }
  }
}, 60 * 1000); // Check every minute

// Monitor server status (optional)
setInterval(() => {
  const activeGames = gameManager.getActiveGames();
  const openTables = gameManager.listOpenTables();
  console.log(`[Status] Active games: ${activeGames.length}, Open tables: ${openTables.length}`);
}, 5 * 60 * 1000); // Every 5 minutes

// ============ SERVER STARTUP ============

const server = app.listen(PORT, () => {
  console.log(`[Server] Running on http://localhost:${PORT}`);
  console.log(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`[Server] Database: ${process.env.MONGODB_URI}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('[Server] Server closed');
    mongoose.connection.close();
    process.exit(0);
  });
});

// ============ EXPORTS ============

module.exports = { app, gameManager };

// ============ EXAMPLE: FULL REQUEST LIFECYCLE ============

/**
 * SCENARIO: Player A creates a table, Player B joins, they start a game,
 *           and Player A plays a card.
 * 
 * Step 1: Player A Logs In
 * ────────────────────────
 * Request:
 *   POST /api/auth/login
 *   { "email": "alice@example.com", "password": "secret" }
 * 
 * Route Handler (auth.js):
 *   1. Validate email/password (query DB)
 *   2. If valid, set req.session.userId = userId_A, req.session.username = "Alice"
 * 
 * Response: { success: true, userId: 123, username: "Alice" }
 * Browser now has session cookie with userId_A
 * 
 * 
 * Step 2: Player A Creates Table
 * ──────────────────────────────
 * Request:
 *   POST /api/tables
 *   { "maxPlayers": 2, "expansions": [], "teams": false, "parley": false }
 * 
 * Route Handler (tables.js):
 *   1. Check req.session.userId exists (requireAuth middleware)
 *   2. Call gameManager.createTable(userId_A, "Alice", { maxPlayers: 2, ... })
 * 
 * GameManager:
 *   1. Generate tableId = "table_0_1700000000000"
 *   2. Create table data with Player A seated
 *   3. Store in this.tables.set(tableId, tableData)
 *   4. Return tableId
 * 
 * Response: { success: true, tableId: "table_0_1700000000000" }
 * 
 * 
 * Step 3: Player B Joins Table
 * ────────────────────────────
 * Request:
 *   POST /api/tables/table_0_1700000000000/join
 *   (Player B's session has userId_B, username = "Bob")
 * 
 * Route Handler (tables.js):
 *   1. Extract tableId from URL
 *   2. Call gameManager.joinTable(tableId, userId_B, "Bob")
 * 
 * GameManager:
 *   1. Find table by tableId
 *   2. Validate table exists and is in 'waiting' status
 *   3. Validate player not already seated
 *   4. Validate table has space
 *   5. Add Player B to table.players array
 *   6. Return { success: true, message: "Joined table" }
 * 
 * Response: { success: true, tableId: "table_0_1700000000000" }
 * 
 * 
 * Step 4: Player A Starts Game
 * ────────────────────────────
 * Request:
 *   POST /api/games/table_0_1700000000000/start
 *   (Player A's session userId_A)
 * 
 * Route Handler (games.js):
 *   1. Extract tableId from URL
 *   2. Call gameManager.startGame(tableId, userId_A)
 * 
 * GameManager.startGame():
 *   1. Find table by tableId
 *   2. Validate initiator is table creator
 *   3. Validate >= 2 players
 *   4. Set table.status = 'starting'
 *   5. Create GameState instance:
 *      new GameStateClass({
 *        instanceID: 0,
 *        gameConfig: {
 *          players: [userId_A, userId_B],
 *          expansions: [],
 *          teams: false,
 *          parley: false
 *        }
 *      })
 *   6. Call gameState.SetupGame() to load and shuffle cards, deal starting hands
 *   7. Generate gameId = "game_0_1700000000000"
 *   8. Register game:
 *      this.games.set(gameId, {
 *        gameId,
 *        gameState,
 *        tableId,
 *        players: [{userId: userId_A, username: "Alice"}, {userId: userId_B, username: "Bob"}],
 *        status: 'active',
 *        currentTurn: 0,
 *        decidingPlayer: 0 // Alice's turn
 *      })
 *   9. Initialize action queue:
 *      this.actionQueues.set(gameId, Promise.resolve())
 *   10. Set table.status = 'started'
 *   11. Return { success: true, gameId: "game_0_1700000000000" }
 * 
 * Response: { success: true, gameId: "game_0_1700000000000" }
 * Browser now knows gameId and starts polling game state
 * 
 * 
 * Step 5: Player A Plays Card
 * ───────────────────────────
 * Request:
 *   POST /api/game/action
 *   {
 *     "gameId": "game_0_1700000000000",
 *     "action": "play-card",
 *     "payload": { "cardId": 42 }
 *   }
 *   (Player A's session userId_A)
 * 
 * Route Handler (gameAction.js):
 *   1. Extract gameId, action, payload from request body
 *   2. Call gameManager.enqueueAction(gameId, userId_A, "play-card", { cardId: 42 })
 * 
 * GameManager.enqueueAction():
 *   1. Find game by gameId ✓
 *   2. Find player index (userId_A → playerIndex = 0) ✓
 *   3. Check if this action requires turn (play-card: yes)
 *   4. Validate it's Alice's turn:
 *      game.decidingPlayer === 0 ✓
 *   5. Get current action queue:
 *      currentQueue = this.actionQueues.get(gameId) = Promise.resolve()
 *   6. Chain new action:
 *      newQueue = currentQueue.then(() => this._executeAction(...))
 *   7. Update queue:
 *      this.actionQueues.set(gameId, newQueue)
 *   8. Return newQueue (Promise that resolves when action completes)
 * 
 * GameManager._executeAction():
 *   1. Get game (still exists) ✓
 *   2. Get playerIndex = 0 ✓
 *   3. Get gameState reference
 *   4. Dispatch to action handler:
 *      result = this._actionPlayCard(gameState, 0, { cardId: 42 })
 *   5. Mark state dirty:
 *      gameState.MarkStateEffectDirty()
 *   6. Return result
 * 
 * GameManager._actionPlayCard():
 *   1. Get player's hand from gameState.getPlayerHand(0)
 *   2. Find card with cID === 42
 *   3. Validate card exists in hand ✓
 *   4. Remove card from hand
 *   5. Apply card effects (via RulesEngine) - GAME LOGIC HERE
 *   6. Update achievements, stacks, scores, etc.
 *   7. Return { success: true, result: { cardId: 42, effects: [...] } }
 * 
 * Back to Route Handler:
 *   1. enqueueAction promise resolves with result
 *   2. Response sent to client:
 *      {
 *        success: true,
 *        action: "play-card",
 *        result: { cardId: 42, effects: [...] },
 *        message: "Card played"
 *      }
 * 
 * 
 * Step 6: Player B Checks Game State
 * ──────────────────────────────────
 * Request:
 *   GET /api/games/game_0_1700000000000/player-view
 *   (Player B's session userId_B)
 * 
 * Route Handler (games.js):
 *   1. Extract gameId from URL
 *   2. Call gameManager.getGameState(gameId, userId_B)
 * 
 * GameManager.getGameState():
 *   1. Find game by gameId ✓
 *   2. Find Player B's index (userId_B → playerIndex = 1) ✓
 *   3. Return sanitized state (don't leak opponent's hand):
 *      {
 *        gameId: "game_0_1700000000000",
 *        status: "active",
 *        currentTurn: 0,
 *        decidingPlayer: 1,  // Bob's turn now (Alice passed control implicitly)
 *        decidingPlayerName: "Bob",
 *        playerIndex: 1,
 *        players: [{userId: userId_A, username: "Alice"}, ...],
 *        playerCount: 2
 *      }
 * 
 * Response: { success: true, gameState: {...} }
 * 
 * 
 * CONCURRENCY EXAMPLE
 * ───────────────────
 * What if Player A and Player B both try to play cards simultaneously?
 * 
 * At same time:
 *   Player A: POST /api/game/action (play-card, cardId: 10)
 *   Player B: POST /api/game/action (play-card, cardId: 20) - INVALID, not B's turn
 * 
 * Timeline:
 *   T=0 ms: A's request arrives
 *           → enqueueAction called
 *           → currentQueue = Promise.resolve()
 *           → newQueue = Promise.then(() => executeAction A)
 *           → actionQueues.set(gameId, newQueue)
 *           → returns newQueue (pending)
 *
 *   T=0 ms: B's request arrives (before A's action completes!)
 *           → enqueueAction called
 *           → currentQueue = newQueue (still pending on A)
 *           → newQueueB = currentQueue.then(() => executeAction B)
 *           → actionQueues.set(gameId, newQueueB)
 *           → returns newQueueB (pending)
 * 
 *   T=50ms: A's action executes
 *           → Validates A's turn: ✓
 *           → Executes _actionPlayCard(gameState, 0, { cardId: 10 })
 *           → game.decidingPlayer = 1 (B's turn now)
 *           → newQueue resolves
 *
 *   T=50ms: B's action starts (chained after A)
 *           → Validates B's turn: ✓ (now index 1, and decidingPlayer is 1)
 *           → Executes _actionPlayCard(gameState, 1, { cardId: 20 })
 *           → game.decidingPlayer = 0 (A's turn now)
 *           → newQueueB resolves
 * 
 * Result: Both actions completed successfully, in order!
 * If action timing had made it B's turn before the validation check, it would
 * have detected game.decidingPlayer !== 1 and rejected the action.
 * 
 * ════════════════════════════════════════════════════════════════════════
 */

// ============ QUICK REFERENCE: GAMEMANAGER API ============

/**
 * Tables
 * ──────
 * gameManager.createTable(userId, username, options)
 *   → tableId
 * 
 * gameManager.listOpenTables()
 *   → [ { tableId, creator, playerCount, ... }, ... ]
 * 
 * gameManager.getTable(tableId)
 *   → { tableId, players, status, ... } or null
 * 
 * gameManager.joinTable(tableId, userId, username)
 *   → { success, message }
 * 
 * gameManager.leaveTable(tableId, userId)
 *   → { success, message }
 * 
 * Games
 * ─────
 * gameManager.startGame(tableId, initiatorUserId)
 *   → { success, gameId?, message }
 * 
 * gameManager.getGame(gameId)
 *   → { gameId, status, players, ... } or null
 * 
 * gameManager.getGameState(gameId, userId)
 *   → { gameId, status, decidingPlayer, ... } or null
 * 
 * gameManager.endGame(gameId, shouldSave = true)
 *   → Promise<{ success, message }>
 * 
 * Actions (async)
 * ───────────────
 * gameManager.enqueueAction(gameId, userId, action, payload)
 *   → Promise<{ success, result?, message }>
 * 
 * Examples:
 *   - 'play-card': { cardId, targetData? }
 *   - 'claim-achievement': { achievementId }
 *   - 'pass': {}
 *   - 'end-turn': {}
 * 
 * Persistence
 * ───────────
 * gameManager.saveGame(gameId)
 *   → Promise<{ success, message }>
 * 
 * gameManager.restoreGame(gameId)
 *   → Promise<{ success, message }>
 */

# GameManager Setup & Quick Start

## Files Created

### Core Service
- `src/services/GameManager.js` - Central game orchestrator

### Route Handlers
- `website/Login/routes/auth.js` - User authentication
- `website/Login/routes/tables.js` - Table lobby management
- `website/Login/routes/games.js` - Game lifecycle
- `website/Login/routes/gameAction.js` - In-game actions

### Documentation
- `GAMEMANAGER_ARCHITECTURE.md` - Complete system design

---

## Quick Start

### 1. Install Dependencies

```bash
cd website/Login
npm install
# Ensure you have: express, express-session, mongoose, connect-mongo, dotenv
```

### 2. Environment Setup

Create or verify `.env` file:

```env
PORT=30128
MONGODB_URI=mongodb://localhost:27017/innovation
SESSION_SECRET=your-secret-key-here
```

### 3. Start Server

```bash
npm start
# or with nodemon for development
npx nodemon server.js
```

### 4. Test Endpoints

#### Create Table
```bash
curl -X POST http://localhost:30128/api/tables \
  -H "Content-Type: application/json" \
  -d '{"maxPlayers": 4, "expansions": [], "teams": false, "parley": false}'
```

#### List Tables
```bash
curl http://localhost:30128/api/tables
```

#### Join Table
```bash
curl -X POST http://localhost:30128/api/tables/table_0_XXX/join
```

#### Start Game
```bash
curl -X POST http://localhost:30128/api/games/table_0_XXX/start
```

#### Play Card (example action)
```bash
curl -X POST http://localhost:30128/api/game/play-card \
  -H "Content-Type: application/json" \
  -d '{
    "gameId": "game_0_XXX",
    "cardId": 42,
    "targetData": {"target": "opponent"}
  }'
```

---

## Implementation Checklist

### ✅ Completed
- [x] GameManager service (tables, games, action queuing)
- [x] Route handlers (auth, tables, games, gameAction)
- [x] Session middleware & auth checks
- [x] Error handling & HTTP status codes
- [x] Documentation

### ⏳ To Do

#### 1. Action Handlers
Implement game logic in `GameManager.js`:

```javascript
_actionPlayCard(gameState, playerIndex, { cardId, targetData }) {
  // 1. Get player's hand
  const hand = gameState.getPlayerHand(playerIndex);
  
  // 2. Find and validate card
  const card = hand.find(c => c.cID === cardId);
  if (!card) return { success: false, message: 'Card not in hand' };
  
  // 3. Remove from hand, apply effects
  hand.splice(hand.indexOf(card), 1);
  
  // 4. Resolve card effects (via RulesEngine)
  const effects = gameState.RulesEngine.resolveCard(card, playerIndex, targetData);
  
  // 5. Update game state (achievements, stacks, scores, etc.)
  effects.forEach(e => this._applyEffect(gameState, e));
  
  return { success: true, result: { cardId, effects } };
}

_actionClaimAchievement(gameState, playerIndex, { achievementId }) {
  // TODO: Implement achievement claiming logic
}

_actionPass(gameState, playerIndex, {}) {
  // TODO: Implement pass logic
}

_actionEndTurn(gameState, playerIndex, {}) {
  // TODO: Implement end-turn logic (cleanup, phase transitions)
}
```

#### 2. Game Persistence
Implement `saveGame()` and `restoreGame()`:

```javascript
async saveGame(gameId) {
  const game = this.games.get(gameId);
  const snapshot = {
    gameId,
    tableId: game.tableId,
    players: game.players,
    gameState: JSON.stringify(game.gameState), // or custom serialization
    status: game.status,
    currentTurn: game.currentTurn,
    timestamp: new Date(),
  };
  
  // Save to MongoDB collection 'game_snapshots'
  await GameSnapshot.create(snapshot);
  return { success: true };
}

async restoreGame(gameId) {
  const snapshot = await GameSnapshot.findOne({ gameId });
  if (!snapshot) return { success: false };
  
  const game = this.games.get(gameId);
  // Restore state from snapshot
  return { success: true };
}
```

#### 3. WebSocket Integration (Optional)
Use `socket.io` for real-time updates:

```javascript
// server.js
const io = require('socket.io')(server);

io.on('connection', (socket) => {
  socket.on('game:join', (gameId) => {
    socket.join(`game:${gameId}`);
  });
  
  socket.on('game:action', (gameId, action, payload) => {
    gameManager.enqueueAction(gameId, userId, action, payload)
      .then(result => {
        // Broadcast to all players in game
        io.to(`game:${gameId}`).emit('game:updated', result);
      });
  });
});
```

#### 4. Client-Side Integration
Build UI in `website/Login/public/`:

```javascript
// gameView.js
class GameView {
  constructor(gameId, userId) {
    this.gameId = gameId;
    this.userId = userId;
  }
  
  async playCard(cardId) {
    const res = await fetch('/api/game/play-card', {
      method: 'POST',
      body: JSON.stringify({ gameId: this.gameId, cardId })
    });
    const data = await res.json();
    if (data.success) {
      this.refreshGameState();
    }
  }
  
  async refreshGameState() {
    const res = await fetch(`/api/games/${this.gameId}/player-view`);
    const { gameState } = await res.json();
    this.render(gameState);
  }
}
```

#### 5. Database Schemas
Create Mongoose models for persistence:

```javascript
// models/GameSnapshot.js
const gameSnapshotSchema = new mongoose.Schema({
  gameId: String,
  tableId: String,
  players: [{ userId: Number, username: String }],
  gameState: Object, // Serialized GameState
  status: String,
  currentTurn: Number,
  createdAt: Date,
  updatedAt: Date,
});
```

#### 6. Error Recovery
Handle disconnections, timeouts, and crashes:

```javascript
// Detect inactive games and clean up
setInterval(() => {
  const now = Date.now();
  for (const [gameId, game] of gameManager.games) {
    if (now - game.createdAt > 24 * 60 * 60 * 1000) {
      gameManager.endGame(gameId, true);
    }
  }
}, 60 * 1000); // Every minute
```

---

## Architecture Diagrams

### Request Flow
```
Browser
  ↓
HTTP Request (POST /api/game/action)
  ↓
Route Handler (gameAction.js)
  ├─ Validate auth (session)
  ├─ Validate input (gameId, action, payload)
  └─ Call gameManager.enqueueAction()
    ↓
  GameManager
  ├─ Find game & validate player
  ├─ Check turn ownership
  ├─ Queue action (Promise-based)
  └─ Execute _executeAction()
    ↓
  Action Handler (_actionPlayCard, etc.)
  ├─ Update GameState
  ├─ Apply card effects
  └─ Mark state dirty
    ↓
  Return result to route
    ↓
  HTTP Response (200 OK + JSON result)
    ↓
  Browser updates UI
```

### Action Queue Serialization
```
Time →
Action 1: play-card
  ├─ Queue: Promise A
  ├─ Execute: ████████ (10ms)
  └─ Resolve
    ↓
Action 2: pass (arrives while A executes)
  ├─ Queue: Promise B (after A)
  ├─ Execute: ██ (5ms)
  └─ Resolve
    ↓
Action 3: play-card (arrives while B queued)
  ├─ Queue: Promise C (after B)
  ├─ Execute: ████████ (10ms)
  └─ Resolve

Result: Sequential execution (no race conditions)
```

---

## Debugging

### Enable Logging
In GameManager:
```javascript
console.log(`[GameManager] Created table ${tableId} by ${creatorName}`);
console.log(`[GameManager] Started game ${gameId} from table ${tableId}`);
console.log(`[GameManager] Error executing action ${action}:`, err);
```

### Monitor Active Games
```bash
curl http://localhost:30128/api/games
```

### Check Game State
```bash
curl http://localhost:30128/api/games/game_0_XXX/player-view
```

---

## Next Steps

1. **Implement action handlers** (`_actionPlayCard`, etc.)
2. **Add game persistence** (save/restore to MongoDB)
3. **Integrate WebSocket** for real-time updates
4. **Build client UI** (HTML/CSS/JS in public/)
5. **Add unit tests** (Jest)
6. **Deploy** (Node.js hosting)

---

## Support

For questions or issues:
1. Check `GAMEMANAGER_ARCHITECTURE.md` for design details
2. Review route examples in `website/Login/routes/`
3. Inspect GameManager method signatures in `src/services/GameManager.js`
4. Add console logs to trace request flow

Good luck! 🚀

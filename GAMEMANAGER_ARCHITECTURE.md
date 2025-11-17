# GameManager Architecture

## Overview

The **GameManager** is the central service that orchestrates the entire game lifecycle, from table creation through game completion. It manages:

- **Table Registry**: Lobby tables where players gather before starting a game
- **Game Registry**: Active game instances with their states
- **Action Queues**: Per-game serialization of concurrent player actions
- **Game Lifecycle**: Creation, initialization, turn management, and completion

---

## Architecture

### High-Level Flow

```
User Login → Create/Join Table → Start Game → Game Actions → End Game
    ↓              ↓                  ↓              ↓            ↓
  Auth         Tables          GameManager      Queued        Save
  Routes       Routes          startGame()      Actions       State
```

### Key Components

#### 1. **GameManager** (`src/services/GameManager.js`)

Central orchestrator with three main responsibilities:

**Table Management**
- `createTable(userId, username, options)` → tableId
- `listOpenTables()` → table summaries
- `joinTable(tableId, userId, username)` → { success, message }
- `leaveTable(tableId, userId)` → { success, message }

**Game Lifecycle**
- `startGame(tableId, initiatorUserId)` → { success, gameId?, message }
- `getGame(gameId)` → game object
- `getGameState(gameId, userId)` → sanitized state for player
- `endGame(gameId, shouldSave)` → { success, message }

**Action Execution**
- `enqueueAction(gameId, userId, action, payload)` → Promise<{ success, result?, message }>
  - Serializes concurrent player requests per game
  - Returns result once action completes
  - Validates turn ownership and player membership

**Persistence**
- `saveGame(gameId)` → Promise<{ success, message }>
- `restoreGame(gameId)` → Promise<{ success, message }>

#### 2. **Route Handlers**

Routes delegate to GameManager and handle HTTP concerns (auth, validation, responses).

| Route                          | Method | Purpose                              |
|--------------------------------|--------|--------------------------------------|
| `/api/auth/register`           | POST   | Register new user                    |
| `/api/auth/login`              | POST   | Authenticate user                    |
| `/api/auth/logout`             | POST   | Destroy session                      |
| `/api/auth/user`               | GET    | Get current user info                |
| `/api/tables`                  | POST   | Create table                         |
| `/api/tables`                  | GET    | List open tables                     |
| `/api/tables/:tableId`         | GET    | Get table details                    |
| `/api/tables/:tableId/join`    | POST   | Join table                           |
| `/api/tables/:tableId/leave`   | POST   | Leave table                          |
| `/api/games/:tableId/start`    | POST   | Start game from table                |
| `/api/games/:gameId`           | GET    | Get game details                     |
| `/api/games/:gameId/player-view` | GET  | Get sanitized game state for player  |
| `/api/games/:gameId/end`       | POST   | End game                             |
| `/api/game/action`             | POST   | Dispatch action (queued)             |
| `/api/game/play-card`          | POST   | Play a card                          |
| `/api/game/claim-achievement`  | POST   | Claim an achievement                 |
| `/api/game/pass`               | POST   | Pass turn                            |
| `/api/game/end-turn`           | POST   | End turn                             |

---

## Action Queuing & Serialization

### Problem
Multiple players can send actions concurrently (e.g., Player A plays a card while Player B tries to interrupt). This creates race conditions.

### Solution
**Per-game action queue** using JavaScript Promises:

```javascript
// Map<gameId, Promise> tracks the current queue
this.actionQueues = new Map();

// When action arrives:
const currentQueue = this.actionQueues.get(gameId) || Promise.resolve();
const newQueue = currentQueue.then(() => this._executeAction(...));
this.actionQueues.set(gameId, newQueue);

return newQueue; // Client waits for result
```

### Execution Guarantee
1. Action 1 arrives → queued as `Promise A`
2. Action 2 arrives (while A executes) → queued as `Promise B` (after A)
3. Action 3 arrives (while B queued) → queued as `Promise C` (after B)
4. Result: **Sequential execution** (A → B → C), **no data corruption**

---

## GameState Integration

### Initialization
```javascript
const gameState = new GameStateClass({
  instanceID: uniqueId,
  gameConfig: {
    players: [userId1, userId2, ...],
    expansions: [CardSet.BASE, ...],
    teams: false,
    parley: false,
  },
});

gameState.SetupGame(); // Load cards, shuffle, deal hands
```

### State Access
GameManager keeps reference to `GameState` and exposes:
- `getGameState(gameId, userId)` → filtered state for client
- `_executeAction()` → mutates GameState internally

### Action Handlers (Stubs to Implement)
```javascript
_actionPlayCard(gameState, playerIndex, { cardId, targetData })
_actionClaimAchievement(gameState, playerIndex, { achievementId })
_actionPass(gameState, playerIndex, {})
_actionEndTurn(gameState, playerIndex, {})
```

Each calls `gameState.MarkStateEffectDirty()` on success to signal state updates.

---

## Client-Server Communication

### Typical Flow: Player Plays a Card

**Client Request**
```json
POST /api/game/action
{
  "gameId": "game_1_1700000000000",
  "action": "play-card",
  "payload": {
    "cardId": 42,
    "targetData": { "target": "opponent1" }
  }
}
```

**Server Processing**
1. Route receives request, validates auth
2. Calls `gameManager.enqueueAction(gameId, userId, 'play-card', payload)`
3. GameManager:
   - Finds game & player
   - Validates it's player's turn
   - Queues execution (waits for previous actions to finish)
   - Calls `_actionPlayCard()`
   - Updates GameState
   - Returns result

**Client Response**
```json
{
  "success": true,
  "action": "play-card",
  "result": { "cardId": 42, "affected": [...] },
  "message": "Card played"
}
```

### Polling for State Updates (Alternative to WebSocket)

After action completes, client can poll:
```javascript
GET /api/games/:gameId/player-view
```

Returns sanitized state snapshot for that player only.

---

## Example: Complete Game Flow

### Step 1: Create Table
```
Player A: POST /api/tables
  ↓
GameManager.createTable(userId_A, "Alice", { maxPlayers: 4 })
  ↓
Returns: tableId = "table_0_1700000000000"
```

### Step 2: Join Table
```
Player B: POST /api/tables/:tableId/join
  ↓
GameManager.joinTable(tableId, userId_B, "Bob")
  ↓
Table now has [Alice, Bob]
```

### Step 3: Start Game
```
Player A: POST /api/games/:tableId/start
  ↓
GameManager.startGame(tableId, userId_A)
  ├─ Creates GameState instance
  ├─ Calls gameState.SetupGame()
  ├─ Registers game with gameId = "game_0_1700000000000"
  ├─ Initializes action queue for gameId
  └─ Returns { success: true, gameId }
```

### Step 4: Player A Plays Card
```
Player A: POST /api/game/action
  {
    "gameId": "game_0_1700000000000",
    "action": "play-card",
    "payload": { "cardId": 5 }
  }
  ↓
GameManager.enqueueAction(...) [queued]
  ├─ Validate player's turn ✓
  ├─ Execute _actionPlayCard()
  ├─ Update GameState
  ├─ game.decidingPlayer = 1 (Bob's turn now)
  └─ Return { success: true, ... }
```

### Step 5: Player B Passes
```
Player B: POST /api/game/action
  {
    "gameId": "game_0_1700000000000",
    "action": "pass"
  }
  ↓
GameManager.enqueueAction(...) [queued after previous action]
  ├─ Validate player's turn ✓
  ├─ Execute _actionPass()
  ├─ game.decidingPlayer = 0 (Alice's turn)
  └─ Return { success: true, ... }
```

### Step 6: End Game
```
When game completes:
  POST /api/games/:gameId/end
  ↓
GameManager.endGame(gameId, shouldSave=true)
  ├─ Save game snapshot to DB
  ├─ Mark as completed
  ├─ Clean up action queue (after 5s delay)
  └─ Return { success: true, ... }
```

---

## Dependency Injection

GameManager is initialized with required models:

```javascript
const gameManager = new GameManager({
  CardDatabase: require('../../src/models/CardDatabase').CardDatabase.getInstance(),
  GameStateClass: require('../../src/models/GameState').GameState
});

app.locals.gameManager = gameManager; // Available to all routes
```

This allows easy testing and mocking.

---

## Error Handling

All operations return consistent `{ success: bool, message: string, ...? }` objects:

```javascript
// Success
{ success: true, tableId: "table_0_...", message: "Table created" }

// Failure
{ success: false, message: "Table is full" }
```

Routes map to HTTP status codes:
- `201 Created` for successful POST (table/game created)
- `200 OK` for successful GET/POST (data fetched/updated)
- `400 Bad Request` for validation/logic errors
- `401 Unauthorized` for auth failures
- `404 Not Found` for missing resources
- `500 Internal Server Error` for unexpected errors

---

## Future Enhancements

### 1. WebSocket Integration
Replace polling with live updates:
```javascript
// io.on('game:updated', (gameId, state) => { ... })
```

### 2. Game Persistence
Implement `saveGame()` and `restoreGame()` to recover from crashes:
```javascript
// Snapshot gameState to DB, restore on server restart
```

### 3. Player Reconnection
Track disconnected players, allow rejoin:
```javascript
// If Player A disconnects, hold game state for ~5 min
// If they reconnect, resume from where they left
```

### 4. AI Opponents
Add NPC players for 1v1 practice:
```javascript
// gameManager.addAIPlayer(gameId)
```

### 5. Spectators
Allow observers to watch games:
```javascript
// gameManager.addSpectator(gameId, userId)
```

---

## Testing

Example unit tests:

```javascript
describe('GameManager', () => {
  it('creates a table', () => {
    const mgr = new GameManager({...});
    const tableId = mgr.createTable(1, 'Alice', { maxPlayers: 4 });
    expect(tableId).toBeDefined();
  });

  it('prevents action when not player turn', async () => {
    // Setup game with 2 players
    const result = await mgr.enqueueAction(gameId, userId2, 'play-card', {...});
    expect(result.success).toBe(false);
    expect(result.message).toContain('not your turn');
  });

  it('serializes concurrent actions', async () => {
    const p1 = mgr.enqueueAction(gameId, userId1, 'play-card', {...});
    const p2 = mgr.enqueueAction(gameId, userId1, 'play-card', {...}); // Invalid
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1.success).toBe(true);
    expect(r2.success).toBe(false); // Not the player's turn anymore
  });
});
```

---

## File Structure

```
website/Login/
├── server.js              # Express app, middleware, route mounting
├── routes/
│   ├── auth.js            # Authentication endpoints
│   ├── tables.js          # Table creation/join/leave
│   ├── games.js           # Game start/end/state
│   └── gameAction.js      # In-game actions (play card, pass, etc.)
├── public/
│   ├── login.html
│   ├── lobby.html
│   ├── auth.js            # Client-side auth logic
│   └── ...

src/
├── services/
│   └── GameManager.js     # Central orchestrator
├── models/
│   ├── GameState.ts       # Game state & rules
│   ├── GameConfig.ts      # Configuration
│   ├── CardDatabase.ts    # Card loading
│   └── ...
```

---

## Summary

The GameManager provides a **robust, scalable foundation** for multiplayer game management:

✅ **Table lobby** before game starts  
✅ **Per-game action queuing** for concurrent player requests  
✅ **Turn validation** to prevent cheating  
✅ **Session isolation** (players only see their own data)  
✅ **Game persistence** hooks for save/restore  
✅ **Extensible architecture** for future features (WebSocket, AI, spectators)  

Ready to implement game logic handlers and client-side UI!

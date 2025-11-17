# GameManager Visual Diagrams & Flow Charts

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Action Queuing Diagram](#action-queuing-diagram)
3. [Request Flow Diagrams](#request-flow-diagrams)
4. [Game Lifecycle State Machine](#game-lifecycle-state-machine)
5. [Data Flow Examples](#data-flow-examples)
6. [Authentication & Session Flow](#authentication--session-flow)

---

## System Architecture

### High-Level Component Diagram

```
┌────────────────────────────────────────────────────────────────┐
│                        Browser                                  │
│  - Lobby UI (list tables, create table)                        │
│  - Game UI (hand, stacks, achievements)                        │
│  - Action buttons (play card, pass, claim achievement)         │
└─────────────────────────────┬──────────────────────────────────┘
                              │ HTTP
                              ↓
┌────────────────────────────────────────────────────────────────┐
│                      Express Server                             │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Middleware Layer                                         │  │
│  │ ├─ express.json()       (parse JSON bodies)             │  │
│  │ ├─ express.session()    (manage sessions)               │  │
│  │ ├─ express.static()     (serve public assets)           │  │
│  │ └─ requireAuth          (custom: check userId)          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Route Handlers                                           │  │
│  │ ├─ /api/auth/*        → auth.js                         │  │
│  │ ├─ /api/tables/*      → tables.js                       │  │
│  │ ├─ /api/games/*       → games.js                        │  │
│  │ └─ /api/game/*        → gameAction.js                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ GameManager Service                                      │  │
│  │ ├─ createTable()       (create new table)               │  │
│  │ ├─ joinTable()         (add player to table)            │  │
│  │ ├─ startGame()         (create GameState, register)     │  │
│  │ ├─ enqueueAction()     (serialize player actions)       │  │
│  │ ├─ getGame()           (retrieve game data)             │  │
│  │ ├─ getGameState()      (filtered view for player)       │  │
│  │ ├─ saveGame()          (persist to DB)                  │  │
│  │ └─ endGame()           (cleanup)                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Game Model Layer                                         │  │
│  │ ├─ GameState           (game rules, hand, stacks)       │  │
│  │ ├─ GameConfig          (player list, expansions)        │  │
│  │ ├─ RulesEngine         (card effects, rules)            │  │
│  │ └─ CardDatabase        (load cards from JSON)           │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┴─────────────────────┐
        ↓                                           ↓
┌───────────────────────┐            ┌───────────────────────┐
│    MongoDB            │            │  Session Store        │
│  (Persistence)        │            │  (in MongoDB)         │
│ ┌─────────────────┐   │            │ ┌─────────────────┐   │
│ │ game_snapshots  │   │            │ │ sessions        │   │
│ │ user_accounts   │   │            │ │ (userId, data)  │   │
│ │ achievements    │   │            │ └─────────────────┘   │
│ └─────────────────┘   │            │                       │
└───────────────────────┘            └───────────────────────┘
```

---

## Action Queuing Diagram

### Problem: Without Action Queuing (Race Condition)

```
Time →
T0    T5       T10      T15      T20      T25      T30      T35
|     |         |        |        |        |        |        |
Player A: play-card (hand[0])
|
├─ Read hand[0] (card ID: 5)
|
├─ ✓ Validate: hand contains card 5
|
└─ Remove from hand
   
                           Player B: play-card (hand[0])  [CONCURRENT!]
                           |
                           ├─ Read hand[0] (card ID: ???)  <-- WRONG CARD!
                           |   (A already removed it)
                           |
                           ├─ Validate: hand contains ???
                           |
                           └─ ERROR or INVALID STATE!

RESULT: Data corruption, game broken 🔴
```

### Solution: With Action Queuing (Serialized)

```
Time →
T0    T5       T10      T15      T20      T25      T30      T35
|     |         |        |        |        |        |        |
Player A: play-card (hand[0])
│
├─ Queue: Promise A
│
├─ Execute:
│  ├─ Read hand[0] (card ID: 5)
│  ├─ Validate: hand contains card 5 ✓
│  ├─ Remove from hand
│  ├─ Apply effects
│  └─ Resolve Promise A ✓
│
└─────────────────────────────────────────────────────────────
                                        ↓
                        Player B: play-card (hand[0])  [WHILE A EXECUTING]
                        │
                        ├─ Queue: Promise B (chained after Promise A)
                        │
                        ├─ WAIT... A is still executing
                        │
                        └─ (Promise B pending until Promise A done)
                        │
                        └─────────────────────────────────────
                                            ↓
                                    Promise A completes
                                    decidingPlayer = 1 (B's turn)
                                    │
                                    ├─ Execute Promise B:
                                    │  ├─ Validate: B's turn?
                                    │  │  decidingPlayer (1) === B's index (1) ✓
                                    │  │
                                    │  ├─ Read hand[0] (card ID: 7)
                                    │  ├─ Remove from hand
                                    │  ├─ Apply effects
                                    │  └─ Resolve Promise B ✓
                                    │
                                    └─ Both actions succeed! ✓

RESULT: Clean serialized execution, no race conditions 🟢
```

---

## Request Flow Diagrams

### Flow 1: Create Table

```
Browser                Express              GameManager          MongoDB
  │                      │                       │                  │
  ├─ POST /api/tables ──→│                       │                  │
  │ (Create table)       │                       │                  │
  │                      ├─ (requireAuth check) ─┤                  │
  │                      │ (session.userId ok?) ✓│                  │
  │                      │                       │                  │
  │                      ├─ gameManager.         │                  │
  │                      │  createTable() ──────→│                  │
  │                      │                       ├─ tableId =       │
  │                      │                       │  "table_0_XXX"   │
  │                      │                       │                  │
  │                      │                       ├─ Store in        │
  │                      │                       │  this.tables.    │
  │                      │                       │  set(tableId,    │
  │                      │                       │  { players: [...] │
  │                      │                       │  })              │
  │                      │                       │                  │
  │                      │← tableId ────────────┤                  │
  │                      │                       │                  │
  │← 201 Created ────────┤                       │                  │
  │ { tableId }          │                       │                  │
  │                      │                       │                  │
  └─ Show in lobby ──────────────────────────────────────────────────┘
```

### Flow 2: Play Card (Action Queuing)

```
Player A              Express           GameManager         GameState
  │                     │                   │                  │
  ├─ POST /api/game/    │                   │                  │
  │  play-card ────────→│                   │                  │
  │ (cardId: 42)        │                   │                  │
  │                     ├─ gameManager.     │                  │
  │                     │  enqueueAction() ─→│                  │
  │                     │  gameId, userId,  │                  │
  │                     │  'play-card',{...}│                  │
  │                     │                   │                  │
  │                     │                   ├─ Validate:       │
  │                     │                   │ - Game exists?✓   │
  │                     │                   │ - Player in game? ✓
  │                     │                   │ - Player's turn?✓ │
  │                     │                   │                  │
  │                     │                   ├─ Queue:          │
  │                     │                   │ actionQueues.    │
  │                     │                   │ get(gameId)      │
  │                     │                   │ .then(execute)   │
  │                     │                   │                  │
  │                     │                   ├─ _executeAction()→│
  │                     │                   │                  ├─ getPlayerHand(0)
  │                     │                   │                  ├─ Find card(42)
  │                     │                   │                  ├─ Remove from hand
  │                     │                   │                  ├─ Apply effects
  │                     │                   │                  ├─ MarkStateEffectDirty()
  │                     │                   │←────────────────┤
  │                     │                   │                  │
  │                     │← { success, ... }─│                  │
  │                     │                   │                  │
  │← 200 OK ────────────┤                   │                  │
  │ { cardId, effects }  │                   │                  │
  │                     │                   │                  │
  └─ Update UI ─────────────────────────────────────────────────┘
```

---

## Game Lifecycle State Machine

```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    LOBBY PHASE                          │   │
│  │                                                         │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │ Table (waiting)                                  │   │   │
│  │  │ ├─ Players: [Alice]                              │   │   │
│  │  │ ├─ Status: waiting                               │   │   │
│  │  │ └─ Created: Player A                             │   │   │
│  │  └──────────────────┬───────────────────────────────┘   │   │
│  │                     │                                   │   │
│  │        ┌────────────┴─────────────┬──────────────┐     │   │
│  │        │                          │              │     │   │
│  │   Player B joins          Player C joins    Timeout    │   │
│  │        │                          │              │     │   │
│  │        ↓                          ↓              ↓     │   │
│  │  Table (2 players)      Table (3 players)  Table DELETED  │   │
│  │  ├─ Players: [A, B]     ├─ Players: [A,B,C]              │   │
│  │  └─ Status: waiting     └─ Status: waiting               │   │
│  │        │                         │                      │   │
│  │        │                  Player A clicks START          │   │
│  │        │                         │                      │   │
│  │        └─────────────────────────┴───────────────────┐  │   │
│  │                                                      ↓  │   │
│  └──────────────────────────────────────────────────────┼──┘   │
│                                                         │       │
│  ┌────────────────────────────────────────────────────┐│       │
│  │                  ACTIVE GAME PHASE                 ││       │
│  │                                                    ││       │
│  │  ┌──────────────────────────────────────────────┐ ││       │
│  │  │ Game (active)                                │ ││       │
│  │  │ ├─ GameId: "game_0_XXX"                      │ ││       │
│  │  │ ├─ Players: [Alice, Bob]                     │ ││       │
│  │  │ ├─ Deciding: Alice (turn 0)                  │ ││       │
│  │  │ ├─ Status: active                            │ ││       │
│  │  │ └─ Actions queue: Promise.resolve()          │ ││       │
│  │  └─────────────┬──────────────────────────────┘ ││       │
│  │                │                                 ││       │
│  │   ┌────────────┴─────────────┬────────────┐    ││       │
│  │   │                          │            │    ││       │
│  │ Action A            Action B      Action C     ││       │
│  │ (Alice)             (Bob)         (Alice)      ││       │
│  │ play-card           pass          claim-achv   ││       │
│  │   │                 │              │           ││       │
│  │   ↓                 │              │           ││       │
│  │  ✓ Execute          │              │           ││       │
│  │  ✓ Queued B ────→   │              │           ││       │
│  │  ✓ Turn → Bob       │              │           ││       │
│  │                     ↓              │           ││       │
│  │                    ✓ Execute       │           ││       │
│  │                    ✓ Queued C ─→   │           ││       │
│  │                    ✓ Turn → Alice  │           ││       │
│  │                                    ↓           ││       │
│  │                                   ✓ Execute    ││       │
│  │                                   ✓ Queued... ││       │
│  │                                                ││       │
│  │  (Game continues with queued actions)        ││       │
│  │                                                ││       │
│  │  ├─ Last action executed                     ││       │
│  │  ├─ Winner determined                        ││       │
│  │  └─ Game ends                                 ││       │
│  │        │                                      ││       │
│  │        └──────────────┬───────────────────────┘│       │
│  └──────────────────────┼────────────────────────┼┘       │
│                         │                        │        │
│  ┌──────────────────────┼────────────────────────┼─────┐  │
│  │                      │ (Optional) Save to DB  ↓      │  │
│  │         COMPLETED   │ MongoDB GameSnapshot   │      │  │
│  │                      │                        │      │  │
│  │  ┌──────────────────────────────────────┐    │      │  │
│  │  │ Game (completed)                     │    │      │  │
│  │  │ ├─ Status: completed                 │    │      │  │
│  │  │ ├─ Winner: Alice                     │    │      │  │
│  │  │ ├─ Final scores: {A: 42, B: 35}     │    │      │  │
│  │  │ └─ Action queue cleaned up           │    │      │  │
│  │  └──────────────────────────────────────┘    │      │  │
│  │                                              │      │  │
│  │  ✓ Saved to DB if requested               │      │  │
│  │  ✓ Can restore on server restart          │      │  │
│  │  ✓ Can display replay/history             │      │  │
│  └───────────────────────────────────────────┘      │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## Data Flow Examples

### Example 1: Alice Creates Table, Bob Joins, Start Game

```
STEP 1: Alice creates table
┌────────────────────────────────────────────────────┐
│ GameManager.tables                                  │
│                                                    │
│ table_0_1700000000000: {                           │
│   tableId: "table_0_1700000000000",               │
│   creatorUserId: 1001,                            │
│   creatorName: "Alice",                           │
│   maxPlayers: 2,                                  │
│   players: [                                      │
│     { userId: 1001, username: "Alice" }          │
│   ],                                              │
│   status: "waiting",                              │
│   gameConfig: {                                   │
│     players: [1001],                              │
│     expansions: [],                               │
│     teams: false,                                 │
│     parley: false                                 │
│   }                                               │
│ }                                                 │
└────────────────────────────────────────────────────┘

STEP 2: Bob joins
┌────────────────────────────────────────────────────┐
│ GameManager.tables                                  │
│                                                    │
│ table_0_1700000000000: {                           │
│   tableId: "table_0_1700000000000",               │
│   creatorUserId: 1001,                            │
│   creatorName: "Alice",                           │
│   maxPlayers: 2,                                  │
│   players: [                                      │
│     { userId: 1001, username: "Alice" },         │
│     { userId: 1002, username: "Bob" }    ← ADDED │
│   ],                                              │
│   status: "waiting",                              │
│   gameConfig: {                                   │
│     players: [1001, 1002],         ← UPDATED    │
│     expansions: [],                               │
│     teams: false,                                 │
│     parley: false                                 │
│   }                                               │
│ }                                                 │
└────────────────────────────────────────────────────┘

STEP 3: Alice starts game
┌────────────────────────────────────────────────────┐
│ GameManager.tables                                  │
│                                                    │
│ table_0_1700000000000: {                           │
│   ...                                             │
│   status: "started",        ← UPDATED            │
│   ...                                             │
│ }                                                 │
│                                                    │
│ GameManager.games                    ← NEW!     │
│                                                    │
│ game_0_1700000000001: {                          │
│   gameId: "game_0_1700000000001",                │
│   tableId: "table_0_1700000000000",              │
│   gameState: GameState {                         │
│     gsInstanceID: 0,                             │
│     gsStatus: "ACTIVE",                          │
│     gsHands: [                                   │
│       [Card(1), Card(5), ...],  // Alice's hand │
│       [Card(2), Card(7), ...]   // Bob's hand   │
│     ],                                           │
│     gsStacks: [[], []],                          │
│     gsAchievements: [],                          │
│     ...                                          │
│   },                                             │
│   players: [                                     │
│     { userId: 1001, username: "Alice" },        │
│     { userId: 1002, username: "Bob" }           │
│   ],                                             │
│   status: "active",                              │
│   currentTurn: 0,                                │
│   decidingPlayer: 0,   ← Alice's turn           │
│   createdAt: Date                                │
│ }                                                 │
│                                                    │
│ GameManager.actionQueues              ← NEW!   │
│                                                    │
│ "game_0_1700000000001": Promise.resolve()        │
└────────────────────────────────────────────────────┘
```

---

## Authentication & Session Flow

```
┌────────────────────────────────────────────────────────────────┐
│ Browser (No Session)                                           │
│                                                                │
│ User types: localhost:30128                                   │
│              ↓                                                 │
│         GET /                                                 │
└────────────────────────────────────────────────────────────────┘
                          │
                          ↓
┌────────────────────────────────────────────────────────────────┐
│ Express Server                                                 │
│                                                                │
│ app.get('/', (req, res) => {                                  │
│   if (req.session.userId) {                                   │
│     → Serve lobby.html                                        │
│   } else {                                                    │
│     → Serve login.html  ← NO SESSION YET                      │
│   }                                                           │
│ })                                                            │
└────────────────────────────────────────────────────────────────┘
                          │
                          ↓
┌────────────────────────────────────────────────────────────────┐
│ Browser Receives login.html                                   │
│                                                                │
│ User enters:                                                   │
│   email: alice@example.com                                    │
│   password: secret123                                         │
│                                                                │
│ User clicks LOGIN                                             │
│   ↓                                                            │
│   POST /api/auth/login                                        │
│   { email, password }                                         │
└────────────────────────────────────────────────────────────────┘
                          │
                          ↓
┌────────────────────────────────────────────────────────────────┐
│ Express Route: /api/auth/login                                │
│                                                                │
│ router.post('/login', async (req, res) => {                  │
│   const { email, password } = req.body;                       │
│                                                                │
│   // TODO: Query DB, verify password hash                     │
│   const user = await User.findOne({ email });                │
│   if (!user || !bcrypt.compare(password, user.hash)) {        │
│     → return 401 Unauthorized                                 │
│   }                                                           │
│                                                                │
│   // Set session (creates session in MongoDB)                 │
│   req.session.userId = user._id;                             │
│   req.session.username = user.username;                      │
│                                                                │
│   → return 200 OK { userId, username }                        │
│ })                                                            │
└────────────────────────────────────────────────────────────────┘
                          │
                          ↓
┌────────────────────────────────────────────────────────────────┐
│ Browser Receives Response                                     │
│                                                                │
│ ✓ Response has Set-Cookie header:                            │
│   Set-Cookie: connect.sid=abc123; HttpOnly; SameSite=strict  │
│                                                                │
│ ✓ Browser stores cookie (can't be read by JS, secure)        │
│ ✓ Redirect to localhost:30128                                │
└────────────────────────────────────────────────────────────────┘
                          │
                          ↓
┌────────────────────────────────────────────────────────────────┐
│ Express Server                                                 │
│                                                                │
│ GET / (with session cookie)                                  │
│                                                                │
│ app.get('/', (req, res) => {                                  │
│   if (req.session.userId) {  ← Middleware restored session   │
│     → Serve lobby.html  ✓                                     │
│   } else {                                                    │
│     → Serve login.html                                        │
│   }                                                           │
│ })                                                            │
└────────────────────────────────────────────────────────────────┘
                          │
                          ↓
┌────────────────────────────────────────────────────────────────┐
│ Browser Receives lobby.html                                   │
│                                                                │
│ Lobby page loads JavaScript                                  │
│   ↓                                                            │
│   GET /api/tables (with session cookie)                       │
│   ↓                                                            │
│ Express requireAuth middleware:                               │
│   if (req.session.userId) next();  ✓ Continue                │
│   else res.401                                                │
│   ↓                                                            │
│ Route executes, returns list of open tables                   │
│   ↓                                                            │
│ Display tables to user                                        │
└────────────────────────────────────────────────────────────────┘

All subsequent requests (POST /api/tables, POST /api/game/action, etc.)
carry the session cookie automatically → req.session.userId available
```

---

## Concurrency Example: Two Players Simultaneously

```
T=0ms
  Player A: POST /api/game/action (play-card)
  Player B: POST /api/game/action (play-card)  [SAME TIME]
  
  Both requests arrive at Express server simultaneously

T=0ms (Route Handler for A)
  ├─ Extract gameId, action, payload
  ├─ Call gameManager.enqueueAction(gameId, userA, 'play-card', {...})
  │   Returns: Promise (pending)
  │
  │ GameManager.enqueueAction (internal):
  │   ├─ currentQueue = actionQueues.get(gameId) = Promise.resolve()
  │   ├─ newQueue = currentQueue.then(() => executeAction A)
  │   ├─ actionQueues.set(gameId, newQueue)
  │   └─ return newQueue (pending)
  │
  └─ res.json() waits for Promise to resolve

T=0ms (Route Handler for B)
  ├─ Extract gameId, action, payload
  ├─ Call gameManager.enqueueAction(gameId, userB, 'play-card', {...})
  │   Returns: Promise (pending)
  │
  │ GameManager.enqueueAction (internal):
  │   ├─ currentQueue = actionQueues.get(gameId) = newQueue (from A, still pending!)
  │   ├─ newQueueB = currentQueue.then(() => executeAction B)
  │   ├─ actionQueues.set(gameId, newQueueB)
  │   └─ return newQueueB (pending, chained after newQueue)
  │
  └─ res.json() waits for Promise to resolve

T=5ms
  Promise newQueue resolves:
  
  _executeAction(gameId, userA, 'play-card', {...}):
    ├─ game = games.get(gameId) ✓
    ├─ playerIndex = 0 ✓
    ├─ Turn validation: game.decidingPlayer (0) === playerIndex (0) ✓
    ├─ _actionPlayCard(gameState, 0, {...})
    │   ├─ Get Alice's hand
    │   ├─ Find card (42)
    │   ├─ Remove from hand
    │   ├─ Apply effects
    │   └─ return { success: true, result: {...} }
    ├─ gameState.MarkStateEffectDirty()
    ├─ game.decidingPlayer = 1  ← TURN TRANSFERRED!
    └─ return { success: true, ... }
  
  Route A responds with:
    { success: true, action: "play-card", result: {...} }

T=6ms
  Promise newQueueB starts executing:
  
  _executeAction(gameId, userB, 'play-card', {...}):
    ├─ game = games.get(gameId) ✓
    ├─ playerIndex = 1 ✓
    ├─ Turn validation: game.decidingPlayer (1) === playerIndex (1) ✓
    ├─ _actionPlayCard(gameState, 1, {...})
    │   ├─ Get Bob's hand
    │   ├─ Find card (20)
    │   ├─ Remove from hand
    │   ├─ Apply effects
    │   └─ return { success: true, result: {...} }
    ├─ gameState.MarkStateEffectDirty()
    ├─ game.decidingPlayer = 0  ← TURN TRANSFERRED BACK!
    └─ return { success: true, ... }
  
  Route B responds with:
    { success: true, action: "play-card", result: {...} }

RESULT: Both actions executed successfully, in serial order, no conflicts! ✅
```

---

## Summary of Data Flow

```
Input                 Processing              Storage              Output
─────────────────────────────────────────────────────────────────────────

Login Request    →    Auth Route         →    Session Store    →    Browser
                 →    Password Hash      →    (MongoDB)         →    Cookie
                 →    Validate User      →                      →    ✓ Logged In

Create Table     →    Tables Route       →    GameManager      →    Browser
                 →    Generate TableId   →    .tables Map       →    TableId
                 →    Validate Auth      →    (in memory)       →    ✓ Created

Join Table       →    Tables Route       →    GameManager      →    Browser
                 →    Find Table         →    .tables[id]       →    ✓ Joined
                 →    Add Player         →    (update)          →

Start Game       →    Games Route        →    GameManager      →    Browser
                 →    Create GameState   →    .games Map        →    GameId
                 →    Initialize Queue   →    (in memory)       →    ✓ Started
                 →    Setup Game         →    GameState         →

Play Card        →    GameAction Route   →    ActionQueue      →    Browser
                 →    Enqueue Action     →    (Promise)         →    Result
                 →    Serialize Exec     →    GameState         →    ✓ Played
                 →    Validate Turn      →    (updated)         →
                 →    Apply Effects      →                      →

Get Game State   →    Games Route        →    GameManager      →    Browser
                 →    Filter for Player  →    .games Map        →    Sanitized
                 →    (hide opponent)    →    (read only)       →    State
```

---

## References

For detailed information, see:
- `GAMEMANAGER_ARCHITECTURE.md` - Full system design
- `INTEGRATION_EXAMPLE.js` - Complete code walkthrough
- `src/services/GameManager.js` - Implementation
- `website/Login/routes/*.js` - Route handlers

---

*Diagrams created: November 16, 2025*

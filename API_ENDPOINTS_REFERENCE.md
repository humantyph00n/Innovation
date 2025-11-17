# GameManager API Endpoints Reference

Complete API documentation for all implemented endpoints.

---

## Authentication Endpoints

### POST /api/auth/register
Register a new user account

**Request:**
```json
{
  "username": "alice",
  "email": "alice@example.com",
  "password": "secret123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Registered successfully",
  "userId": 12345,
  "username": "alice"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Missing required fields"
}
```

---

### POST /api/auth/login
Authenticate and create session

**Request:**
```json
{
  "email": "alice@example.com",
  "password": "secret123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged in successfully",
  "userId": 12345,
  "username": "alice"
}
```

**Cookies:** `Set-Cookie: connect.sid=...; HttpOnly; SameSite=strict`

---

### POST /api/auth/logout
Destroy user session

**Request:**
```
POST /api/auth/logout
(no body required)
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### GET /api/auth/user
Get current authenticated user info

**Request:**
```
GET /api/auth/user
(requires session cookie)
```

**Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "userId": 12345,
    "username": "alice"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Not authenticated"
}
```

---

### GET /api/auth/check
Check if user is authenticated

**Request:**
```
GET /api/auth/check
```

**Response (Authenticated):**
```json
{
  "authenticated": true,
  "userId": 12345
}
```

**Response (Not Authenticated):**
```json
{
  "authenticated": false
}
```

---

## Table Management Endpoints

### POST /api/tables
Create a new game table

**Request:**
```json
{
  "maxPlayers": 2,
  "expansions": [],
  "teams": false,
  "parley": false
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "tableId": "table_0_1700000000000",
  "message": "Table created successfully"
}
```

---

### GET /api/tables
List all open tables (waiting for players)

**Request:**
```
GET /api/tables
(requires session)
```

**Response (200 OK):**
```json
{
  "success": true,
  "tables": [
    {
      "tableId": "table_0_1700000000000",
      "creator": "alice",
      "playerCount": 1,
      "maxPlayers": 4,
      "createdAt": "2025-11-16T10:30:00Z"
    },
    {
      "tableId": "table_1_1700000000100",
      "creator": "bob",
      "playerCount": 2,
      "maxPlayers": 2,
      "createdAt": "2025-11-16T10:31:00Z"
    }
  ],
  "count": 2
}
```

---

### GET /api/tables/:tableId
Get detailed table information

**Request:**
```
GET /api/tables/table_0_1700000000000
(requires session)
```

**Response (200 OK):**
```json
{
  "success": true,
  "table": {
    "tableId": "table_0_1700000000000",
    "creatorUserId": 1001,
    "creatorName": "alice",
    "maxPlayers": 4,
    "players": [
      { "userId": 1001, "username": "alice", "joinedAt": "2025-11-16T10:30:00Z" },
      { "userId": 1002, "username": "bob", "joinedAt": "2025-11-16T10:31:00Z" }
    ],
    "status": "waiting",
    "createdAt": "2025-11-16T10:30:00Z"
  }
}
```

**Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Table not found"
}
```

---

### POST /api/tables/:tableId/join
Join an existing table

**Request:**
```
POST /api/tables/table_0_1700000000000/join
(requires session, no body)
```

**Response (200 OK):**
```json
{
  "success": true,
  "tableId": "table_0_1700000000000",
  "message": "Joined table"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Table is full"
}
```

**Other Error Messages:**
- "Table not found"
- "Table is not accepting new players"
- "You are already seated at this table"

---

### POST /api/tables/:tableId/leave
Leave a table

**Request:**
```
POST /api/tables/table_0_1700000000000/leave
(requires session, no body)
```

**Response (200 OK):**
```json
{
  "success": true,
  "tableId": "table_0_1700000000000",
  "message": "Left table"
}
```

---

## Game Lifecycle Endpoints

### POST /api/games/:tableId/start
Start a game from a table

**Request:**
```
POST /api/games/table_0_1700000000000/start
(requires session as table creator, no body)
```

**Response (201 Created):**
```json
{
  "success": true,
  "gameId": "game_0_1700000000000",
  "message": "Game started"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Only the table creator can start the game"
}
```

**Other Error Messages:**
- "Table not found"
- "Need at least 2 players to start a game"
- "Game has already started"

---

### GET /api/games/:gameId
Get full game details (all players' info)

**Request:**
```
GET /api/games/game_0_1700000000000
(requires session)
```

**Response (200 OK):**
```json
{
  "success": true,
  "game": {
    "gameId": "game_0_1700000000000",
    "status": "active",
    "currentTurn": 0,
    "decidingPlayer": 0,
    "decidingPlayerName": "alice",
    "players": [
      { "userId": 1001, "username": "alice" },
      { "userId": 1002, "username": "bob" }
    ],
    "playerCount": 2,
    "createdAt": "2025-11-16T10:30:00Z"
  }
}
```

---

### GET /api/games/:gameId/player-view
Get filtered game state for current player (sanitized)

**Request:**
```
GET /api/games/game_0_1700000000000/player-view
(requires session, hides opponent data)
```

**Response (200 OK):**
```json
{
  "success": true,
  "gameState": {
    "gameId": "game_0_1700000000000",
    "status": "active",
    "currentTurn": 0,
    "decidingPlayer": 0,
    "decidingPlayerName": "alice",
    "playerIndex": 1,
    "players": [
      { "userId": 1001, "username": "alice" },
      { "userId": 1002, "username": "bob" }
    ],
    "playerCount": 2
  }
}
```

**Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Game not found or you are not a player"
}
```

---

### POST /api/games/:gameId/end
End an active game

**Request:**
```json
{
  "shouldSave": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Game ended"
}
```

---

### GET /api/games
List all active games (monitoring/debugging)

**Request:**
```
GET /api/games
(requires session)
```

**Response (200 OK):**
```json
{
  "success": true,
  "games": [
    {
      "gameId": "game_0_1700000000000",
      "status": "active",
      "playerCount": 2,
      "currentTurn": 0,
      "createdAt": "2025-11-16T10:30:00Z"
    }
  ],
  "count": 1
}
```

---

## Game Action Endpoints

### POST /api/game/action
Generic action dispatcher (all actions queued and serialized)

**Request:**
```json
{
  "gameId": "game_0_1700000000000",
  "action": "play-card",
  "payload": {
    "cardId": 42,
    "targetData": { "target": "opponent" }
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "action": "play-card",
  "result": {
    "cardId": 42,
    "effects": [
      { "type": "draw", "count": 2 },
      { "type": "damage", "target": "opponent", "amount": 3 }
    ]
  },
  "message": "Card played"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "It is not your turn"
}
```

**Other Error Messages:**
- "Game not found"
- "You are not a player in this game"
- "Unknown action"
- "Missing gameId or action"

---

### POST /api/game/play-card
Play a card from hand (convenience endpoint)

**Request:**
```json
{
  "gameId": "game_0_1700000000000",
  "cardId": 42,
  "targetData": {
    "target": "opponent1"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Card played",
  "result": {
    "cardId": 42,
    "effects": [...]
  }
}
```

---

### POST /api/game/claim-achievement
Claim an achievement

**Request:**
```json
{
  "gameId": "game_0_1700000000000",
  "achievementId": 5
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Achievement claimed",
  "result": {
    "achievementId": 5,
    "playerIndex": 0
  }
}
```

---

### POST /api/game/pass
Pass the current turn

**Request:**
```json
{
  "gameId": "game_0_1700000000000"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Turn passed",
  "result": {}
}
```

---

### POST /api/game/end-turn
End turn (explicit)

**Request:**
```json
{
  "gameId": "game_0_1700000000000"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Turn ended",
  "result": {}
}
```

---

## Static Pages

### GET /
Root route (redirects based on auth)

**Request:**
```
GET /
```

**Response (Authenticated):**
- Serves `lobby.html` (302 redirect or direct)

**Response (Not Authenticated):**
- Serves `login.html` (302 redirect or direct)

---

## HTTP Status Codes Reference

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | GET request, successful update |
| 201 | Created | Table created, game started |
| 302 | Redirect | Root route redirect |
| 400 | Bad Request | Missing field, validation error |
| 401 | Unauthorized | Not logged in |
| 404 | Not Found | Table/game doesn't exist |
| 500 | Server Error | Unexpected exception |

---

## Common Error Responses

### Missing Authentication
```json
{
  "success": false,
  "message": "Not authenticated"
}
```

### Missing Required Fields
```json
{
  "success": false,
  "message": "Missing gameId or action"
}
```

### Resource Not Found
```json
{
  "success": false,
  "message": "Game not found"
}
```

### Business Logic Error
```json
{
  "success": false,
  "message": "It is not your turn"
}
```

### Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## Example Complete Workflows

### Workflow 1: Create & Start Game
```
1. POST /api/auth/login
   → { userId, session cookie }

2. POST /api/tables
   → { tableId }

3. POST /api/tables/:tableId/join
   (another player)
   → { success }

4. POST /api/games/:tableId/start
   → { gameId }

5. GET /api/games/:gameId/player-view
   → { gameState }
```

### Workflow 2: Play Card
```
1. GET /api/games/:gameId/player-view
   → Check if it's my turn

2. POST /api/game/play-card
   → { result with effects }

3. GET /api/games/:gameId/player-view
   → See updated game state (my turn ended)
```

### Workflow 3: List Tables & Join
```
1. GET /api/tables
   → { tables: [...] }

2. POST /api/tables/:tableId/join
   → { success }

3. GET /api/tables/:tableId
   → { table with my name in players }
```

---

## Rate Limiting (Future Enhancement)

Currently not implemented, but recommended for production:

```
Suggested limits:
- Auth endpoints: 5 req/min per IP
- Action endpoints: 10 req/min per user
- Read endpoints: 30 req/min per user
- Table management: 3 req/min per user
```

---

## CORS (Future Enhancement)

Currently allowing same-origin requests only (secure for single-server).

For multi-origin support, add:
```javascript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(','),
  credentials: true
}));
```

---

## Testing with curl

### Test Login
```bash
curl -X POST http://localhost:30128/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"secret123"}' \
  -c cookies.txt

# Cookies saved to cookies.txt
```

### Test Create Table
```bash
curl -X POST http://localhost:30128/api/tables \
  -H "Content-Type: application/json" \
  -d '{"maxPlayers":2}' \
  -b cookies.txt
```

### Test List Tables
```bash
curl http://localhost:30128/api/tables \
  -b cookies.txt
```

### Test Join Table
```bash
curl -X POST http://localhost:30128/api/tables/table_0_1700000000000/join \
  -b cookies.txt
```

### Test Start Game
```bash
curl -X POST http://localhost:30128/api/games/table_0_1700000000000/start \
  -b cookies.txt
```

### Test Play Card
```bash
curl -X POST http://localhost:30128/api/game/play-card \
  -H "Content-Type: application/json" \
  -d '{"gameId":"game_0_1700000000000","cardId":42}' \
  -b cookies.txt
```

---

## API Summary

| Category | Count | Endpoints |
|----------|-------|-----------|
| Auth | 5 | register, login, logout, user, check |
| Tables | 5 | create, list, get, join, leave |
| Games | 4 | start, get, player-view, end, list |
| Actions | 5 | action, play-card, claim-achievement, pass, end-turn |
| **Total** | **19** | **All endpoints** |

---

*API Reference Complete*  
*Last Updated: November 16, 2025*

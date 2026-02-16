To improve the maintainability and scalability of your application, I recommend splitting the monolithic `GameManager` into four specialized services. This separation of concerns will make the code easier to test, debug, and extend.

Here is the proposed architecture:

### 1. `ContentFilterService`
**Responsibility:** Pure utility for text validation.
*   Loads and caches offensive regex patterns from `src/Regex/offensiveFilters.txt`.
*   Provides an `isOffensive(text: string): Promise<boolean>` method.
*   **Why:** This logic is independent of game state and can be reused anywhere (e.g., chat, usernames).

### 2. `ConnectionManager`
**Responsibility:** Manages the "physical" connections to players.
*   Maintains a registry of connected users (`userID` -> `Response` object).
*   Handles Server-Sent Events (SSE) setup and teardown.
*   Provides methods like `broadcast(message)` and `sendToPlayer(userID, message)`.
*   **Why:** Decouples networking from game logic. If you switch to WebSockets later, you only update this service.

### 3. `TableManager`
**Responsibility:** Manages the "Lobby" state.
*   Maintains the list of open `Table` objects.
*   Handles `createTable`, `joinTable`, `leaveTable`, and `deleteTable`.
*   **Dependencies:**
    *   Uses `ContentFilterService` to validate new table names.
    *   Uses `ConnectionManager` to broadcast lobby updates (new tables, seat changes) to all connected players.

### 4. `GameLifecycleManager`
**Responsibility:** Manages active `GameSession` objects.
*   Handles `startGame` (converting a `Table` into a `GameSession`).
*   Manages the game registry (active games).
*   Handles game persistence (save/load) and cleanup.
*   **Dependencies:**
    *   Uses `ConnectionManager` to send game-specific events to players.

### The New `GameManager` (Orchestrator)
The `GameManager` will become a lightweight container that initializes these services and wires them together.

```typescript
class GameManager {
  public contentFilter: ContentFilterService;
  public connections: ConnectionManager;
  public tables: TableManager;
  public games: GameLifecycleManager;

  constructor() {
    this.contentFilter = new ContentFilterService();
    this.connections = new ConnectionManager();
    
    // Inject dependencies
    this.tables = new TableManager(this.contentFilter, this.connections);
    this.games = new GameLifecycleManager(this.connections);
  }
}
```

### Implementation Steps
1.  **Extract `ContentFilterService`**: Move the regex loading and checking logic.
2.  **Extract `ConnectionManager`**: Move `gmPlayers` list and `registerPlayer`/`deregisterPlayer` logic.
3.  **Extract `TableManager`**: Move `gmTables` and all table-related methods. Update it to call `connectionManager.broadcast()` instead of iterating through players manually.
4.  **Extract `GameLifecycleManager`**: Move `gmGames` and `startGame`/`endGame` logic.
5.  **Refactor Routes**: Update `src/Routes/Tables.js` to call `req.app.locals.gameManager.tables.createTable(...)` instead of the main manager.

---
Prevent multiple simultaneous logins from the same account

Recommended Approach: Session Management with Force Logout
1. Track Active Sessions in GameManager
Modify the Player interface to include session tracking:

interface Player {
  userID: number;
  userName: string;
  response: any;
  sessionID: string;  // Add this
  loginTime: Date;    // Add this
}

2. Modify the Login Route
Update /api/auth/login to check for existing sessions:

authRouter.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Missing username/email or password' });
    }

    const user = await User.findOne({ $or: [{ username }, { email: username }] });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.userStatus !== 'active') {
      return res.status(403).json({ success: false, message: `Account is ${user.userStatus}` });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // **NEW: Check for existing session**
    const gameManager = req.app.locals.gameManager;
    const existingPlayer = gameManager.getPlayerByID(user.id);
    
    if (existingPlayer) {
      // Force logout the existing session
      gameManager.deregisterPlayer(user.id, user.username);
      
      // Optionally notify the old session
      try {
        existingPlayer.response.write(`data: ${JSON.stringify({
          type: 'session',
          action: 'force-logout',
          message: 'Your account was logged in from another location'
        })}\n\n`);
      } catch (e) {
        // Old connection might be dead
      }
    }

    // Set new session
    req.session.userID = user.id;
    req.session.username = username;

    return res.status(200).json({ 
      success: true, 
      message: 'Logged in successfully', 
      userID: user.id, 
      username: user.username 
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});


3. Add Helper Method to GameManager
Add this method to GameManager:

/**
 * Get a player by their userID
 * @param userID - ID of player to find
 * @returns Player object or undefined
 */
public getPlayerByID(userID: number): Player | undefined {
  return this.gmPlayers.find(p => p.userID === userID);
}

4. Handle Force Logout on Client
In your SSE connection handler (likely in useLobbyData.js), add:

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'session' && data.action === 'force-logout') {
    // Show notification to user
    alert(data.message);
    // Redirect to login
    window.location.href = '/login';
  }
  
  // ... rest of your message handling
};

---

Adapting Carl Chudyk’s *Innovation* for a mobile screen is a fantastic UI/UX challenge. The game is notorious for board sprawl, tiny text, and complex tracking (especially splayed cards and icon counts).

To make it work on a small screen, you have to abandon the idea of a 1:1 physical recreation. Instead, you must abstract the physical space into logical, scannable data.

Here is a blueprint for laying out *Innovation* for a mobile device, prioritizing a **Portrait** orientation for easy, one-handed play.

---

### 1. The Core UI Strategy: Abstraction over Simulation

On a phone, you cannot afford to show a physically splayed pile of 10 cards. The key is to **only show the top card of the 5 color piles** and let the software handle the math for the icons underneath.

### 2. The Portrait Layout Breakdown

Divide the screen vertically into distinct zones, using collapsible menus (bottom sheets and accordions) to save real estate.

#### **Top Zone: Opponent Summary (15% of screen)**

You need to know what your opponent is doing at a glance without cluttering your board.

* **Player Info:** Avatar, Name, current Score, and number of Achievements.
* **The "Mini-Board":** A simple row of 5 colored squares representing their 5 piles. Inside each square, just show the Age number of their top card. Tap a square to view the actual card.
* **Icon Banner:** A thin, persistent strip showing their total count of the 6 game icons.

#### **Middle Zone: The Global Supply & Achievements (15% of screen)**

This sits between the players and should be tightly condensed.

* **Draw Piles:** A single, horizontally scrollable row of decks (Ages 1-10). The top deck clearly highlights the current active age to draw from.
* **Achievements:** Two icons next to the draw piles: one for Standard Achievements, one for Special Achievements. Tap to open a modal window showing which ones are still available.

#### **Bottom-Middle Zone: Your Player Board (50% of screen)**

This is the interactive core of the game.

* **The 5 Piles:** Displayed as a horizontal scrolling carousel, or a 3-top, 2-bottom grid of cards.
* **Top Card Only:** Show the full top card so the Dogma text is readable.
* **Splay Indicators:** Instead of fanning the cards out, put a bold badge on the edge of the pile showing the splay direction (⬅️ Left, ⬆️ Up, ➡️ Right, ⬇️ Down) and a number indicating how many cards are under the top card.
* **Long-Press to View Splay:** If a player *really* wants to see the cards underneath, a long-press opens a vertical list of the cards in that pile.

#### **Bottom Zone: Your Hand & Actions (20% of screen)**

* **The Hand:** Kept in a "Bottom Sheet" drawer. It peeks out showing just the names and colors of the cards. Swipe up to expand the hand into a full-screen view where you can read the Dogmas and select a card to Meld.
* **Action Buttons:** Two persistent floating buttons: **Draw** and **Achieve**. (Melding and Dogma actions are triggered by tapping the cards themselves).

---

### 3. Solving the Biggest Problem: Icon Tracking

The most frequent action in *Innovation* is checking if you have more of a specific icon (Crown, Castle, Leaves, Lightbulb, Factory, Clock) than your opponent to see if a Dogma effect is shared.

You should include an **Icon Tracker Dashboard**. This can be a pull-out tab on the side of the screen or a persistent bar above your player board. It should look something like this:

| Icon | You | Opp | Shared? |
| --- | --- | --- | --- |
| 👑 (Crown) | **5** | 3 | ❌ |
| 🏰 (Castle) | 2 | **6** | ✅ |
| 💡 (Lightbulb) | **4** | **4** | ✅ |

*Highlight the dominant number, and use a simple check/x to indicate if the opponent will share your Dogma if you trigger it.*

---

### 4. Handling Dogma Executions

When a player activates a Dogma, the text is often complex and affects multiple players.

* **Focus Mode:** Dim the rest of the screen and bring the activated card to the center.
* **Step-by-Step Prompts:** Break the Dogma text down. If the card says "I demand you draw a 1. If you do, transfer a 1...", the UI should prompt the opponent with "Drawing a 1..." and then present the transfer option, rather than making the players track the logic flow themselves.

---

### 5. Alternative: Landscape Layout

If you prefer landscape (better for tablets or two-handed play), the layout shifts:

* **Left sidebar:** Persistent Icon Tracker and Opponent Mini-Board.
* **Center:** Your 5 color piles laid out side-by-side perfectly.
* **Right sidebar:** Supply decks, Score, and Achievements.
* **Bottom:** Your Hand (can stay open as a standard card game fan).

Would you like me to elaborate on how the UI could handle the more complex "Special Achievements" or specific interactions like tucking and scoring cards?
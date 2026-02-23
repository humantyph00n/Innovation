# Architectural Flaws and Limitations

Based on an analysis of the codebase, the following flaws and architectural limitations have been identified:

## 1. Scalability & State Management (Major)

*   **In-Memory State Monolith:** The `GameManager` class is a singleton that holds all application state (`gmPlayers`, `gmTables`, `gmGames`) in memory. This leads to several critical issues:
    *   **No Horizontal Scaling:** You cannot run multiple instances of the server (e.g., behind a load balancer) because they wouldn't share the game state.
    *   **Single Point of Failure:** If the server crashes or restarts, all active lobbies and game sessions are instantly lost unless the persistence layer is perfectly robust.
    *   **Resource Contention:** Since a single Node.js process handles all game logic, HTTP requests, and SSE connections, a CPU-intensive operation in one game could lag the entire server for everyone.

## 2. Code Structure & Maintainability

*   **"God Class" Anti-Pattern:**
    *   **`GameManager`:** It's doing too much. It handles player connection management, table lifecycle, game lifecycle, and offensive content filtering. It acts as a controller, service, and repository all in one.
    *   **`GameSession`:** This class also appears to be massive, managing rules, history, timing, and state effects.
*   **Hardcoded File Paths:** In `GameManager.ts`, the path to the offensive filters is hardcoded to a specific local user directory:
    ```typescript
    this.offensiveFiltersPath = '/Users/darinflynn/Innovation/src/Regex/offensiveFilters.txt';
    ```
    This will break immediately if deployed to a different environment or server. It should use `path.join(__dirname, ...)` or an environment variable.

## 3. Reliability & Concurrency

*   **Connection Management:** The SSE implementation in `Tables.js` and `Games.js` directly ties an HTTP connection to a player registry. If the `close` event isn't fired correctly (e.g., server hard crash), you might end up with "zombie" players in `gmPlayers` that prevent the real user from reconnecting or taking actions. ***DONE***
*   **Race Conditions:** While JavaScript is single-threaded, the async nature of the new `offensiveTableNameCheck` combined with the lack of locking on the `gmTables` array could theoretically allow two tables with the same name to be created if requests come in at the exact same millisecond (though unlikely in this specific low-traffic setup). ***DONE***

## 4. Frontend/Backend Coupling

*   **Manual State Synchronization:** The frontend hooks (`useTableData`, `useGameData`) manually patch their local state based on `add`/`remove`/`update` events. If a single event is missed (e.g., network blip), the frontend state will be permanently out of sync with the server until a page refresh. A "sequence number" or "state hash" system is often needed to detect desyncs.

## Recommendations

1.  **Externalize State:** Move game and table state to an external store like Redis. This allows for multiple server instances and persistence across restarts.
2.  **Refactor `GameManager`:** Break it down. Have a `TableService`, `PlayerRegistry`, and `GameService`.
3.  **Fix Paths:** Use relative paths or configuration variables for file access.
4.  **Robust Reconnection:** Implement a "heartbeat" or more robust session recovery mechanism that doesn't rely solely on the TCP connection staying open.

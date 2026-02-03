// Games Routes
// Handles: create game, list games, join game, leave game
import express from 'express';

const gamesRouter = express.Router();

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (req.session.userID) {
    next();
  } else {
    res.status(401).json({ success: false, message: 'Not authenticated' });
  }
};

// GET /api/games/data
// SSE endpoint for real-time game updates
gamesRouter.get('/data', requireAuth, (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
    'Cache-Control': 'no-cache',
  });

  const data = `data: ${JSON.stringify(req.app.locals.gameManager.listOpenTables())}\n\n`;

  res.write(data);

  console.log(`[Game] Connection opened to ${req.session.username} (${req.session.userID})`);
  req.app.locals.gameManager.registerGameObserver(req.session.userID, req.session.username, res);

  req.on('close', () => {
    console.log(`[Game] Connection closed to ${req.session.username} (${req.session.userID})`);
    req.app.locals.gameManager.deregisterGameObserver(req.session.userID);
  });
});

// GET /api/games/:gameId
// Get game details (all players)
gamesRouter.get('/:gameId', requireAuth, (req, res) => {
  try {
    const { gameId } = req.params;
    const gameManager = req.app.locals.gameManager;

    const game = gameManager.getGame(gameId);
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    return res.json({
      success: true,
      game: {
        gameId,
        status: game.status,
        currentTurn: game.currentTurn,
        decidingPlayer: game.decidingPlayer,
        decidingPlayerName: game.players[game.decidingPlayer]?.username,
        players: game.players,
        playerCount: game.players.length,
        createdAt: game.createdAt,
      },
    });
  } catch (error) {
    console.error('Get game error:', error);
    return res.status(500).json({ success: false, message: 'Failed to get game: ' + error.message });
  }
});

// GET /api/games
// List all active games
gamesRouter.get('/', requireAuth, (req, res) => {
  try {
    const games = req.app.locals.gameManager.listGames();

    return res.status(200).json({
      success: true,
      games,
      count: games.length,
    });
  } catch (error) {
    console.error('List games error:', error);
    return res.status(500).json({ success: false, message: 'Failed to list games: ' + error.message });
  }
});

// POST /api/games/:gameID/start
// Start a game from a table (Only the table creator can start)
gamesRouter.post('/:gameID/start', requireAuth, async (req, res) => {
  try {
    const { gameID } = req.params;

    const result = req.app.locals.gameManager.startGame(gameID, req.session.userID);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(201).json({
      success: true,
      gameId: result.gameId,
      message: result.message,
    });
  } catch (error) {
    console.error('Start game error:', error);
    return res.status(500).json({ success: false, message: 'Failed to start game: ' + error.message });
  }
});

// POST /api/games/:gameId/leave
// Leave a game
gamesRouter.post('/:gameId/leave', requireAuth, async (req, res) => {
  try {
    const { gameId } = req.params;

    const result = await req.app.locals.gameManager.leaveGame(gameId, req.session.userID);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error('Leave game error:', error);
    return res.status(500).json({ success: false, message: 'Failed to leave game: ' + error.message });
  }
});

export { gamesRouter };
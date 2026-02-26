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

/**
 * POST /api/gameAction
 * Dispatch a game action (queued and executed serially per game)
 */
gamesRouter.post('/:gameID/action/:action', requireAuth, async (req, res) => {
  try {
    const { gameID, action } = req.body;
    const result = await req.server.locals.gameManager.enqueueAction(
      gameID,
      req.session.userID,
      action
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(201).json({success: true, message: result.message});
  } catch (error) {
    console.error('Action error:', error);
    res.status(500).json({ success: false, message: 'Action failed: ' + error.message });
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

    return res.status(201).json({ success: true, message: result.message });
  } catch (error) {
    console.error('Start game error:', error);
    return res.status(500).json({ success: false, message: 'Failed to start game: ' + error.message });
  }
});

// POST /api/games/:gameID/leave
// Leave a game
gamesRouter.post('/:gameID/leave', requireAuth, async (req, res) => {
  try {
    const { gameID } = req.params;
    const result = await req.app.locals.gameManager.leaveGame(gameID, req.session.userID);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json({ success: true, message: result.message });
  } catch (error) {
    console.error('Leave game error:', error);
    return res.status(500).json({ success: false, message: 'Failed to leave game: ' + error.message });
  }
});

// GET /api/games/:gameID
// Get game details (all players)
gamesRouter.get('/:gameID', requireAuth, (req, res) => {
  try {
    const { gameID } = req.params;
    const game = req.app.locals.gameManager.getGame(gameID);
    
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    return res.json({
      success: true,
      game: {
        gameID: gameID,
        playerNames: game.gsPlayerNames,
        turn: game.gsTurn,
        decidingPlayers: game.gsDecidingPlayers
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
    const games = req.app.locals.gameManager.getGames(req.session.userID);

    return res.status(200).json({ success: true, games });
  } catch (error) {
    console.error('List games error:', error);
    return res.status(500).json({ success: false, message: 'Failed to list games: ' + error.message });
  }
});

export { gamesRouter };
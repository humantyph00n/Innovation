/**
 * Games Routes
 * Handles: start game, get game state, end game, list games
 */

const express = require('express');
const router = express.Router();

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (req.session.userID) {
    next();
  } else {
    res.status(401).json({ success: false, message: 'Not authenticated' });
  }
};

/**
 * POST /api/games/:tableID/start
 * Start a game from a table
 * Only the table creator can start
 */
router.post('/:tableID/start', requireAuth, async (req, res) => {
  try {
    const { tableID } = req.params;
    const gameManager = req.app.locals.gameManager;

    const result = gameManager.startGame(tableID, req.session.userID);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json({
      success: true,
      gameId: result.gameId,
      message: result.message,
    });
  } catch (error) {
    console.error('Start game error:', error);
    res.status(500).json({ success: false, message: 'Failed to start game: ' + error.message });
  }
});

/**
 * GET /api/games/:gameId
 * Get game details (all players)
 */
router.get('/:gameId', requireAuth, (req, res) => {
  try {
    const { gameId } = req.params;
    const gameManager = req.app.locals.gameManager;

    const game = gameManager.getGame(gameId);
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    res.json({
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
    res.status(500).json({ success: false, message: 'Failed to get game: ' + error.message });
  }
});

/**
 * GET /api/games/:gameId/player-view
 * Get sanitized game state for the current player
 * Hides opponent hands, scores, etc.
 */
router.get('/:gameId/player-view', requireAuth, (req, res) => {
  try {
    const { gameId } = req.params;
    const gameManager = req.app.locals.gameManager;

    const gameState = gameManager.getGameState(gameId, req.session.userID);
    if (!gameState) {
      return res.status(404).json({ success: false, message: 'Game not found or you are not a player' });
    }

    res.json({
      success: true,
      gameState,
    });
  } catch (error) {
    console.error('Get player view error:', error);
    res.status(500).json({ success: false, message: 'Failed to get game state: ' + error.message });
  }
});

/**
 * POST /api/games/:gameId/end
 * End a game
 * Optional: only allow creator or admin to end
 */
router.post('/:gameId/end', requireAuth, async (req, res) => {
  try {
    const { gameId } = req.params;
    const { shouldSave } = req.body;
    const gameManager = req.app.locals.gameManager;

    const result = await gameManager.endGame(gameId, shouldSave !== false);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error('End game error:', error);
    res.status(500).json({ success: false, message: 'Failed to end game: ' + error.message });
  }
});

/**
 * GET /api/games
 * List all active games (debugging/monitoring)
 */
router.get('/', requireAuth, (req, res) => {
  try {
    const gameManager = req.app.locals.gameManager;
    const games = gameManager.getActiveGames();

    res.json({
      success: true,
      games,
      count: games.length,
    });
  } catch (error) {
    console.error('List games error:', error);
    res.status(500).json({ success: false, message: 'Failed to list games: ' + error.message });
  }
});

module.exports = router;

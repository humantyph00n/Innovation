/**
 * Games Routes
 * Handles: start game, get game state, end game, list games
 */

const express = require('express');
const router = express.Router();

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (req.session.userId) {
    next();
  } else {
    res.status(401).json({ success: false, message: 'Not authenticated' });
  }
};

/**
 * POST /api/games/:tableId/start
 * Start a game from a table
 * Only the table creator can start
 */
router.post('/:tableId/start', requireAuth, async (req, res) => {
  try {
    const { tableId } = req.params;
    const gameManager = req.app.locals.gameManager;

    const result = gameManager.startGame(tableId, req.session.userId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json({
      success: true,
      gameId: result.gameId,
      message: result.message,
    });
  } catch (err) {
    console.error('Start game error:', err);
    res.status(500).json({ success: false, message: 'Failed to start game' });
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
  } catch (err) {
    console.error('Get game error:', err);
    res.status(500).json({ success: false, message: 'Failed to get game' });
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

    const gameState = gameManager.getGameState(gameId, req.session.userId);
    if (!gameState) {
      return res.status(404).json({ success: false, message: 'Game not found or you are not a player' });
    }

    res.json({
      success: true,
      gameState,
    });
  } catch (err) {
    console.error('Get player view error:', err);
    res.status(500).json({ success: false, message: 'Failed to get game state' });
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
  } catch (err) {
    console.error('End game error:', err);
    res.status(500).json({ success: false, message: 'Failed to end game' });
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
  } catch (err) {
    console.error('List games error:', err);
    res.status(500).json({ success: false, message: 'Failed to list games' });
  }
});

module.exports = router;

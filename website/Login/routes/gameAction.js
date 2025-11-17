/**
 * Game Action Routes
 * Handles: in-game actions (play card, claim achievement, pass, end turn, etc.)
 * All actions are queued per-game to ensure serialized execution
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
 * POST /api/game/action
 * Dispatch a game action (queued and executed serially per game)
 * 
 * Body: {
 *   gameId: string,
 *   action: string (e.g., 'play-card', 'claim-achievement', 'pass', 'end-turn'),
 *   payload: object (action-specific data)
 * }
 */
router.post('/action', requireAuth, async (req, res) => {
  try {
    const { gameId, action, payload } = req.body;
    const gameManager = req.app.locals.gameManager;

    // Validate required fields
    if (!gameId || !action) {
      return res.status(400).json({
        success: false,
        message: 'Missing gameId or action',
      });
    }

    // Enqueue the action (will serialize per game)
    const result = await gameManager.enqueueAction(
      gameId,
      req.session.userId,
      action,
      payload || {}
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      action,
      result: result.result,
      message: result.message,
    });
  } catch (err) {
    console.error('Action error:', err);
    res.status(500).json({ success: false, message: 'Action failed' });
  }
});

/**
 * POST /api/game/play-card
 * Play a card from hand
 * 
 * Body: {
 *   gameId: string,
 *   cardId: number,
 *   targetData?: object (for targeted cards)
 * }
 */
router.post('/play-card', requireAuth, async (req, res) => {
  try {
    const { gameId, cardId, targetData } = req.body;
    const gameManager = req.app.locals.gameManager;

    if (!gameId || cardId === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing gameId or cardId',
      });
    }

    const result = await gameManager.enqueueAction(gameId, req.session.userId, 'play-card', {
      cardId,
      targetData,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: 'Card played',
      result: result.result,
    });
  } catch (err) {
    console.error('Play card error:', err);
    res.status(500).json({ success: false, message: 'Failed to play card' });
  }
});

/**
 * POST /api/game/claim-achievement
 * Claim an achievement
 * 
 * Body: {
 *   gameId: string,
 *   achievementId: number
 * }
 */
router.post('/claim-achievement', requireAuth, async (req, res) => {
  try {
    const { gameId, achievementId } = req.body;
    const gameManager = req.app.locals.gameManager;

    if (!gameId || !achievementId) {
      return res.status(400).json({
        success: false,
        message: 'Missing gameId or achievementId',
      });
    }

    const result = await gameManager.enqueueAction(gameId, req.session.userId, 'claim-achievement', {
      achievementId,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: 'Achievement claimed',
      result: result.result,
    });
  } catch (err) {
    console.error('Claim achievement error:', err);
    res.status(500).json({ success: false, message: 'Failed to claim achievement' });
  }
});

/**
 * POST /api/game/pass
 * Player passes their turn
 * 
 * Body: {
 *   gameId: string
 * }
 */
router.post('/pass', requireAuth, async (req, res) => {
  try {
    const { gameId } = req.body;
    const gameManager = req.app.locals.gameManager;

    if (!gameId) {
      return res.status(400).json({
        success: false,
        message: 'Missing gameId',
      });
    }

    const result = await gameManager.enqueueAction(gameId, req.session.userId, 'pass', {});

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: 'Turn passed',
      result: result.result,
    });
  } catch (err) {
    console.error('Pass error:', err);
    res.status(500).json({ success: false, message: 'Failed to pass' });
  }
});

/**
 * POST /api/game/end-turn
 * End turn explicitly
 * 
 * Body: {
 *   gameId: string
 * }
 */
router.post('/end-turn', requireAuth, async (req, res) => {
  try {
    const { gameId } = req.body;
    const gameManager = req.app.locals.gameManager;

    if (!gameId) {
      return res.status(400).json({
        success: false,
        message: 'Missing gameId',
      });
    }

    const result = await gameManager.enqueueAction(gameId, req.session.userId, 'end-turn', {});

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: 'Turn ended',
      result: result.result,
    });
  } catch (err) {
    console.error('End turn error:', err);
    res.status(500).json({ success: false, message: 'Failed to end turn' });
  }
});

module.exports = router;


/**
 * Game Action Routes
 * Handles: in-game actions (play card, claim achievement, pass, end turn, etc.)
 * All actions are queued per-game to ensure serialized execution
 */
import express from 'express';
const gameActionRouter = express.Router();

/**
 * POST /api/gameAction
 * Dispatch a game action (queued and executed serially per game)
 * 
 * Body: {
 *   gameID: string,
 *   action: string (e.g., 'draw', 'meld', 'dogma', 'achieve', 'choose', 'decree'),
 *   payload: object (action-specific data)
 * }
 * 
 * Action Types and Payloads:
 * - 'draw': {} (no payload needed)
 * - 'meld': { cardId: number, location: 'board' | 'stack' }
 * - 'dogma': { cardId: number }
 * - 'achieve': { cardId: number }
 * - 'choose': { choice: any } (context-dependent)
 * - 'choosePlayer': { playerId: number }
 * - 'chooseCards': { cardIds: number[] }
 * - 'chooseValue': { value: number }
 * - 'chooseColor': { color: string }
 * - 'decree': { cardId: number }
 */
gameActionRouter.post('/gameAction', async (req, res) => {
  // Check authentication inline
  if (!req.session.userID) {
    return res.status(401).json({
        success: false,
        message: 'Please login to take actions'
      });
  }

  try {
    const { gameID, action, payload } = req.body;
    const gameManager = req.server.locals.gameManager;

    // Validate required fields
    if (!gameID || !action) {
      return res.status(400).json({
        success: false,
        message: 'Missing gameID or action',
      });
    }

    // Map action to PlayerInterface method name
    const actionMapping = {
      'draw': 'drawCard',
      'meld': 'meldCard',
      'dogma': 'dogmaCard',
      'achieve': 'achieveCard',
      'choose': 'choose',
      'choosePlayer': 'choosePlayer',
      'chooseCards': 'chooseCards',
      'chooseValue': 'chooseValue',
      'chooseColor': 'chooseColor',
      'decree': 'decreeCard'
    };

    // Validate action is supported
    if (!actionMapping[action]) {
      return res.status(400).json({
        success: false,
        message: `Unsupported action: ${action}`,
        supportedActions: Object.keys(actionMapping)
      });
    }

    // Enqueue the action (will serialize per game)
    const result = await gameManager.enqueueAction(
      gameID,
      req.session.userID,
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
  } catch (error) {
    console.error('Action error:', error);
    res.status(500).json({ success: false, message: 'Action failed: ' + error.message });
  }
});

/**
 * GET /api/game/:gameID/validActions
 * Get the list of valid actions for the current game state
 *
 * Returns: {
 *   success: boolean,
 *   validActions: string[],
 *   currentPlayer: number
 * }
 */
gameActionRouter.get('/game/:gameID/validActions', async (req, res) => {
  // Check authentication inline
  if (!req.session.userID) {
    return res.status(401).json({ 
        success: false,
        message: 'Please login to access this resource'
      });
  }

  try {
    const { gameID } = req.params;
    const gameManager = req.server.locals.gameManager;

    const game = gameManager.getGame(gameID);
    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    // Check if user is a player in this game
    const playerIndex = game.players.findIndex(p => p.userID === req.session.userID);
    if (playerIndex === -1) {
      return res.status(403).json({
        success: false,
        message: 'You are not a player in this game'
      });
    }

    // Determine valid actions based on game state
    const validActions = [];
    
    // If it's this player's turn
    if (game.decidingPlayer === playerIndex) {
      validActions.push('draw', 'meld', 'dogma', 'achieve');
      
      // Check if there are pending choices
      if (game.gameState.pendingChoice) {
        const choiceType = game.gameState.pendingChoice.type;
        if (choiceType === 'player') validActions.push('choosePlayer');
        else if (choiceType === 'cards') validActions.push('chooseCards');
        else if (choiceType === 'value') validActions.push('chooseValue');
        else if (choiceType === 'color') validActions.push('chooseColor');
        else validActions.push('choose');
      }
      
      // Decree is available if player has decree cards
      if (game.gameState.hasDecreeCards && game.gameState.hasDecreeCards(playerIndex)) {
        validActions.push('decree');
      }
    }

    res.json({
      success: true,
      validActions,
      currentPlayer: game.decidingPlayer,
      isYourTurn: game.decidingPlayer === playerIndex
    });
  } catch (error) {
    console.error('Get valid actions error:', error);
    res.status(500).json({ success: false, message: 'Failed to get valid actions: ' + error.message });
  }
});

export { gameActionRouter };
/**
 * Tables Routes
 * Handles: create table, list tables, join table, leave table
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
 * POST /api/tables
 * Create a new table
 * Body: { maxPlayers, expansions, teams, parley }
 */
router.post('/', requireAuth, (req, res) => {
  try {
    const { maxPlayers, expansions, teams, parley } = req.body;
    const gameManager = req.app.locals.gameManager;

    const tableId = gameManager.createTable(
      req.session.userId,
      req.session.username,
      { maxPlayers, expansions, teams, parley }
    );

    res.status(201).json({
      success: true,
      tableId,
      message: 'Table created successfully',
    });
  } catch (err) {
    console.error('Create table error:', err);
    res.status(500).json({ success: false, message: 'Failed to create table' });
  }
});

/**
 * GET /api/tables
 * List all open tables
 */
router.get('/', requireAuth, (req, res) => {
  try {
    const gameManager = req.app.locals.gameManager;
    const tables = gameManager.listOpenTables();

    res.json({
      success: true,
      tables,
      count: tables.length,
    });
  } catch (err) {
    console.error('List tables error:', err);
    res.status(500).json({ success: false, message: 'Failed to list tables' });
  }
});

/**
 * GET /api/tables/:tableId
 * Get table details
 */
router.get('/:tableId', requireAuth, (req, res) => {
  try {
    const { tableId } = req.params;
    const gameManager = req.app.locals.gameManager;
    const table = gameManager.getTable(tableId);

    if (!table) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    res.json({
      success: true,
      table,
    });
  } catch (err) {
    console.error('Get table error:', err);
    res.status(500).json({ success: false, message: 'Failed to get table' });
  }
});

/**
 * POST /api/tables/:tableId/join
 * Join a table
 */
router.post('/:tableId/join', requireAuth, (req, res) => {
  try {
    const { tableId } = req.params;
    const gameManager = req.app.locals.gameManager;

    const result = gameManager.joinTable(
      tableId,
      req.session.userId,
      req.session.username
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      tableId,
      message: result.message,
    });
  } catch (err) {
    console.error('Join table error:', err);
    res.status(500).json({ success: false, message: 'Failed to join table' });
  }
});

/**
 * POST /api/tables/:tableId/leave
 * Leave a table
 */
router.post('/:tableId/leave', requireAuth, (req, res) => {
  try {
    const { tableId } = req.params;
    const gameManager = req.app.locals.gameManager;

    const result = gameManager.leaveTable(tableId, req.session.userId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      tableId,
      message: result.message,
    });
  } catch (err) {
    console.error('Leave table error:', err);
    res.status(500).json({ success: false, message: 'Failed to leave table' });
  }
});

module.exports = router;

/**
 * Tables Routes
 * Handles: create table, list tables, join table, leave table
 */
import express from 'express';

const tablesRouter = express.Router();

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (req.session.userID) {
    next();
  } else {
    res.status(401).json({ success: false, message: 'Not authenticated' });
  }
};

/**
 * GET /api/tables/data
 * List all tables
 */
tablesRouter.get('/data', requireAuth, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  res.writeHead(200, headers);

  const data = `data: ${JSON.stringify(facts)}\n\n`;

  res.write(data);

  const clientId = Date.now();

  const newClient = {
    id: clientId,
    res
  };

  clients.push(newClient);

  req.on('close', () => {
    console.log(`${clientId} Connection closed`);
    clients = clients.filter(client => client.id !== clientId);
  });
});

/**
 * GET /api/tables
 * List all tables
 */
tablesRouter.get('/', requireAuth, (req, res) => {
  try {
    const tables = req.app.locals.gameManager.listOpenTables();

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
 * POST /api/tables
 * Create a new table
 * Body: { maxPlayers, expansions, teams, parley }
 */
tablesRouter.post('/', requireAuth, (req, res) => {
  try {
    const { tableName } = req.body;
    const tableId = req.app.locals.gameManager.createTable(
      req.session.userID,
      tableName
    );

    // Redirect to the table.html page with the table ID as a query parameter
    res.json({
      success: true,
      tableId: tableId//,
      //redirectUrl: `/table.html?id=${tableId}`
    });
  } catch (err) {
    console.error('Create table error:', err);
    res.status(500).json({ success: false, message: 'Failed to create table' });
  }
});

/**
 * GET /api/tables/:tableId
 * Get table details
 */
tablesRouter.get('/:tableId', requireAuth, (req, res) => {
  try {
    const { tableId } = req.params;
    const table = req.app.locals.gameManager.getTable(tableId);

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
tablesRouter.post('/:tableId/join', requireAuth, (req, res) => {
  try {
    const { tableId } = req.params;
    const result = req.app.locals.gameManager.joinTable(
      tableId,
      req.session.userID,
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
tablesRouter.post('/:tableId/leave', requireAuth, (req, res) => {
  try {
    const { tableId } = req.params;
    const result = req.app.locals.gameManager.leaveTable(tableId, req.session.userID);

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

export { tablesRouter };
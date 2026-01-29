// Tables Routes
// Handles: create table, list tables, join table, leave table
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

// GET /api/tables/data
// SSE endpoint for real-time table updates
tablesRouter.get('/data', requireAuth, (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
    'Cache-Control': 'no-cache',
  });

  const data = `data: ${JSON.stringify(req.app.locals.gameManager.listOpenTables())}\n\n`;

  res.write(data);

  console.log(`[Table] Connection opened to ${req.session.username} (${req.session.userID})`);
  req.app.locals.gameManager.registerPlayer(req.session.userID, req.session.username, res);

  req.on('close', () => {
    console.log(`[Table] Connection closed to ${req.session.username} (${req.session.userID})`);
    req.app.locals.gameManager.deregisterPlayer(req.session.userID);
  });
});

// GET /api/tables/:tableID
// Get table details
tablesRouter.get('/:tableID', requireAuth, (req, res) => {
  try {
    const { tableID } = req.params;
    const table = req.app.locals.gameManager.getTable(parseInt(tableID, 10));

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

// GET /api/tables
// List all tables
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

// POST /api/tables/:tableID/join
// Join a table
tablesRouter.post('/:tableID/join', requireAuth, (req, res) => {
  try {
    const { tableID } = req.params;
    const result = req.app.locals.gameManager.joinTable(
      parseInt(tableID, 10),
      req.session.userID
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true
    });
  } catch (err) {
    console.error('Join table error:', err);
    res.status(500).json({ success: false, message: 'Failed to join table' });
  }
});

// POST /api/tables/:tableID/leave
// Leave a table
tablesRouter.post('/:tableID/leave', requireAuth, (req, res) => {
  try {
    const { tableID } = req.params;
    const result = req.app.locals.gameManager.leaveTable(
      parseInt(tableID, 10), 
      req.session.userID
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      tableName: result.tableName
    });
  } catch (err) {
    console.error('Leave table error:', err);
    res.status(500).json({ success: false, message: 'Failed to leave table' });
  }
});

// POST /api/tables
// Create a new table
// Body: { maxPlayers, expansions, teams, parley }
tablesRouter.post('/', requireAuth, (req, res) => {
  try {
    const { tableName } = req.body;
    const table = req.app.locals.gameManager.createTable(
      tableName,
      req.session.userID
    );

    // 
    res.json({
      success: true,
      action: 'add',
      tableID: table.id,
      tableName: tableName
    });
  } catch (err) {
    console.error('Create table error:', err);
    res.status(500).json({ success: false, message: 'Failed to create table' });
  }
});

export { tablesRouter };
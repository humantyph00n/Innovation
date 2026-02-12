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
  const gameManager = req.app.locals.gameManager;

  // Set headers for SSE
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
    'Cache-Control': 'no-cache',
  });

  const data = `data: ${JSON.stringify(req.app.locals.gameManager.listTables())}\n\n`;

  res.write(data);

  gameManager.printGMMessage(`Connection opened to ${req.session.username} (${req.session.userID})`);
  gameManager.registerPlayer(req.session.userID, req.session.username, res);

  req.on('close', () => {
    gameManager.printGMMessage(`Connection closed to ${req.session.username} (${req.session.userID})`);
    gameManager.deregisterPlayer(req.session.userID, req.session.username);
  });
});

// GET /api/tables/:tableID
// Get table details
// tablesRouter.get('/:tableID', requireAuth, (req, res) => {
//   try {
//     const { tableID } = req.params;
//     const table = req.app.locals.gameManager.getTable(parseInt(tableID, 10));

//     if (!table) {
//       return res.status(404).json({ success: false, message: 'Table not found' });
//     }

//     return res.status(200).json({
//       success: true,
//       table,
//     });
//   } catch (error) {
//     console.error('Get table error:', error);
//     return res.status(500).json({ success: false, message: 'Failed to get table: ' + error.message });
//   }
// });

// GET /api/tables
// List all tables
tablesRouter.get('/', requireAuth, (req, res) => {
  try {
    const tables = req.app.locals.gameManager.listTables();

    return res.status(200).json({
      success: true,
      tables
    });
  } catch (error) {
    console.error('List tables error:', error);
    return res.status(500).json({ success: false, message: 'Failed to list tables: ' + error.message });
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

    return res.status(200).json({
      success: true
    });
  } catch (error) {
    console.error('Join table error:', error);
    return res.status(500).json({ success: false, message: 'Failed to join table: ' + error.message });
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

    return res.status(200).json({
      success: true,
      tableName: result.tableName
    });
  } catch (error) {
    console.error('Leave table error:', error);
    return res.status(500).json({ success: false, message: 'Failed to leave table: ' + error.message });
  }
});

// POST /api/tables
// Create a new table
// Body: { maxPlayers, expansions, teams, parley }
tablesRouter.post('/', requireAuth, async (req, res) => {
  try {
    const { tableName } = req.body;
    const table = await req.app.locals.gameManager.createTable(
      tableName,
      req.session.userID
    );

    if (table?.success === false) {
      return res.status(400).json(table);
    }

    //
    return res.status(200).json({
      success: true,
      action: 'add',
      tableID: table.id,
      tableName: tableName
    });
  } catch (error) {
    console.error('Create table error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create table: ' + error.message });
  }
});

export { tablesRouter };
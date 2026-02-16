// Data Routes
// Handles: opening SSE data stream
import express from 'express';

const dataRouter = express.Router();

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (req.session.userID) {
    next();
  } else {
    res.status(401).json({ success: false, message: 'Not authenticated' });
  }
};

// GET /api/data
// SSE endpoint for real-time game updates
dataRouter.get('/', requireAuth, (req, res) => {
  const gameManager = req.app.locals.gameManager;

  // Set headers for SSE
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
    'Cache-Control': 'no-cache',
  });

  gameManager.printGMMessage(`data connection opened to ${req.session.username} (${req.session.userID})`);
  gameManager.registerPlayer(req.session.userID, req.session.username, res);

  req.on('close', () => {
    gameManager.printGMMessage(`data connection closed to ${req.session.username} (${req.session.userID})`);
    gameManager.deregisterPlayer(req.session.userID, req.session.username);
  });
});

export { dataRouter };
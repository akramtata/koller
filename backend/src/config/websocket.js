const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const config = require('./config');

let wss;

const initializeWebSocket = (server) => {
  wss = new WebSocket.Server({ server });

  wss.on('connection', (ws, req) => {
    // Verify token from query string
    const token = req.url.split('token=')[1];
    if (!token) {
      ws.close();
      return;
    }

    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      ws.userId = decoded.id;
      ws.userRole = decoded.role;
    } catch (err) {
      ws.close();
      return;
    }

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        handleMessage(ws, data);
      } catch (err) {
        console.error('WebSocket message error:', err);
      }
    });
  });
};

const handleMessage = (ws, data) => {
  switch (data.type) {
    case 'subscribe':
      ws.subscriptions = data.channels || [];
      break;
    case 'unsubscribe':
      ws.subscriptions = ws.subscriptions.filter(ch => !data.channels.includes(ch));
      break;
  }
};

const broadcastToAdmins = (channel, data) => {
  wss.clients.forEach((client) => {
    if (
      client.readyState === WebSocket.OPEN &&
      client.userRole === 'admin' &&
      client.subscriptions?.includes(channel)
    ) {
      client.send(JSON.stringify({
        channel,
        data
      }));
    }
  });
};

module.exports = {
  initializeWebSocket,
  broadcastToAdmins
}; 
const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const config = require('./config');

let wss;

const initializeWebSocket = (server) => {
  wss = new WebSocket.Server({ 
    server,
    path: '/ws',
    clientTracking: true
  });

  wss.on('connection', (ws, req) => {
    // Verify token from query string
    const url = new URL(req.url, `http://${req.headers.host}`);
    const token = url.searchParams.get('token');
    
    if (!token) {
      ws.close(4001, 'Missing authentication token');
      return;
    }

    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      ws.userId = decoded.id;
      ws.userRole = decoded.role;
      ws.subscriptions = [];
      
      console.log(`✅ WebSocket connected: User ${ws.userId} (${ws.userRole})`);
    } catch (err) {
      console.error('❌ WebSocket authentication failed:', err.message);
      ws.close(4003, 'Invalid authentication token');
      return;
    }

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        handleMessage(ws, data);
      } catch (err) {
        console.error('WebSocket message error:', err);
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Invalid message format'
        }));
      }
    });

    ws.on('close', () => {
      console.log(`⚠️ WebSocket disconnected: User ${ws.userId}`);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    // Send welcome message
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'WebSocket connection established',
      timestamp: new Date().toISOString()
    }));
  });

  console.log('✅ WebSocket server initialized');
};

const handleMessage = (ws, data) => {
  switch (data.type) {
    case 'subscribe':
      if (data.channels && Array.isArray(data.channels)) {
        ws.subscriptions = [...new Set([...ws.subscriptions, ...data.channels])];
        ws.send(JSON.stringify({
          type: 'subscribed',
          channels: ws.subscriptions
        }));
      }
      break;
      
    case 'unsubscribe':
      if (data.channels && Array.isArray(data.channels)) {
        ws.subscriptions = ws.subscriptions.filter(ch => !data.channels.includes(ch));
        ws.send(JSON.stringify({
          type: 'unsubscribed',
          channels: data.channels
        }));
      }
      break;
      
    case 'ping':
      ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
      break;
      
    default:
      ws.send(JSON.stringify({
        type: 'error',
        message: 'Unknown message type'
      }));
  }
};

// Broadcast to all connected clients
const broadcast = (data) => {
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
};

// Broadcast to specific user
const sendToUser = (userId, data) => {
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN && client.userId === userId) {
      client.send(message);
    }
  });
};

// Broadcast to users with specific role
const broadcastToRole = (role, data) => {
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN && client.userRole === role) {
      client.send(message);
    }
  });
};

// Broadcast to admins
const broadcastToAdmins = (data) => {
  broadcastToRole('admin', data);
};

// Send real-time notification
const sendNotification = (userId, notification) => {
  const data = {
    type: 'notification',
    payload: notification,
    timestamp: new Date().toISOString()
  };
  sendToUser(userId, data);
};

// Notify specific users
const notifyUsers = (userIds, notification) => {
  const data = {
    type: 'notification',
    payload: notification,
    timestamp: new Date().toISOString()
  };
  
  userIds.forEach(userId => sendToUser(userId, data));
};

module.exports = {
  initializeWebSocket,
  broadcast,
  sendToUser,
  broadcastToRole,
  broadcastToAdmins,
  sendNotification,
  notifyUsers
}; 
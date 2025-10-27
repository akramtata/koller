// Load environment variables
require('dotenv').config({ path: './config.env' });

const http = require('http');
const { initializeWebSocket } = require('./config/websocket');
const logger = require('./utils/logger');
const connectDB = require('./config/database');

// Import the app (which has all routes and middleware)
const app = require('./app');
const server = http.createServer(app);

// Initialize WebSocket
initializeWebSocket(server);

// Database connection and server start
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to MongoDB
    await connectDB();
    logger.info('✅ MongoDB connection established');
    
    server.listen(PORT, () => {
      logger.info(`✅ Server is running on port ${PORT}`);
      logger.info(`✅ WebSocket server initialized on /ws`);
      console.log(`
╔════════════════════════════════════════════╗
║        TaTa LMS Server Started!            ║
╠════════════════════════════════════════════╣
║  Backend API:  http://localhost:${PORT}     ║
║  Health Check: http://localhost:${PORT}/health ║
║  WebSocket:    ws://localhost:${PORT}/ws   ║
╚════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    logger.error('❌ Unable to connect to the database:', error);
    process.exit(1);
  }
}

startServer(); 
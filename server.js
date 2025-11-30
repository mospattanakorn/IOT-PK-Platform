const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const config = require('./config/index'); // ✅ แก้ไขตรงนี้
const logger = require('./utils/logger');
const mqttService = require('./services/mqttService');

// ==================== IMPORT ROUTES ====================
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const deviceRoutes = require('./routes/devices');

// ==================== CREATE APP ====================
const app = express();
const server = http.createServer(app);

// ==================== SOCKET.IO SETUP ====================
const io = socketIo(server, {
  cors: {
    origin: config.frontendUrl,
    methods: ['GET', 'POST'],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

// ==================== ERROR HANDLERS ====================
process.on('uncaughtException', (error) => {
  console.error('❌ [ERROR] Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ [ERROR] Unhandled Rejection:', reason);
  process.exit(1);
});

// ==================== MIDDLEWARE ====================
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.debug(`${req.method} ${req.path}`);
  next();
});

// ==================== ROUTES ====================

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    mqtt: mqttService.client?.connected ? 'connected' : 'disconnected'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/devices', deviceRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((error, req, res, next) => {
  logger.error('Express error:', error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error'
  });
});

// ==================== DATABASE CONNECTION ====================
async function connectDatabase() {
  try {
    console.log('📊 Connecting to MongoDB...');
    console.log('   URI:', config.mongodbUri);
    
    await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    console.log('✅ MongoDB connected successfully');
    console.log('   Database:', mongoose.connection.db.databaseName);
    return true;
    
  } catch (error) {
    console.error('❌ MongoDB connection failed!');
    console.error('   Error:', error.message);
    console.error('');
    console.error('💡 How to fix:');
    console.error('   - Mac: brew services start mongodb-community');
    console.error('   - Windows: net start MongoDB');
    console.error('   - Linux: sudo systemctl start mongod');
    console.error('   - Docker: docker-compose up -d mongodb');
    return false;
  }
}

// ==================== MQTT CONNECTION ====================
async function connectMQTT() {
  try {
    console.log('📡 Connecting to MQTT Broker...');
    console.log('   Broker:', config.mqttBrokerUrl);
    
    await mqttService.connect(config.mqttBrokerUrl, io);
    
    console.log('✅ MQTT connected to broker');
    console.log('✅ MQTT subscribed to: home/devices/+/register');
    console.log('✅ MQTT subscribed to: home/devices/+/status');
    console.log('✅ MQTT subscribed to: home/devices/+/#');
    return true;
    
  } catch (error) {
    console.error('❌ MQTT connection failed!');
    console.error('   Error:', error.message);
    console.error('');
    console.error('💡 How to fix:');
    console.error('   - Mac: brew services start mosquitto');
    console.error('   - Windows: net start mosquitto');
    console.error('   - Linux: sudo systemctl start mosquitto');
    console.error('   - Docker: docker-compose up -d mosquitto');
    console.error('   - Or install: https://mosquitto.org/download/');
    return false;
  }
}

// ==================== SOCKET.IO HANDLERS ====================
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
  
  socket.on('subscribe-device', (deviceId) => {
    socket.join(`device:${deviceId}`);
    logger.info(`Socket ${socket.id} subscribed to device ${deviceId}`);
  });
  
  socket.on('unsubscribe-device', (deviceId) => {
    socket.leave(`device:${deviceId}`);
    logger.info(`Socket ${socket.id} unsubscribed from device ${deviceId}`);
  });
});

// ==================== START SERVER ====================
async function startServer() {
  console.log('');
  console.log('============================================================');
  console.log('🚀 Starting IoT Platform Backend...');
  console.log('============================================================');
  console.log('');
  
  // Connect to MongoDB
  const dbConnected = await connectDatabase();
  if (!dbConnected) {
    console.error('');
    console.error('❌ [EXIT] Cannot start without MongoDB');
    console.error('');
    process.exit(1);
  }
  
  console.log('');
  
  // Connect to MQTT
  const mqttConnected = await connectMQTT();
  if (!mqttConnected) {
    console.error('');
    console.error('❌ [EXIT] Cannot start without MQTT');
    console.error('');
    process.exit(1);
  }
  
  console.log('');
  
  // Start HTTP server
  server.listen(config.port, () => {
    console.log('============================================================');
    console.log('✅ Server is running!');
    console.log('============================================================');
    console.log('Backend:  http://localhost:' + config.port);
    console.log('Frontend: ' + config.frontendUrl);
    console.log('Health:   http://localhost:' + config.port + '/health');
    console.log('============================================================');
    console.log('');
    console.log('🎉 Ready to accept ESP32 connections!');
    console.log('');
  });
}

// ==================== GRACEFUL SHUTDOWN ====================
async function gracefulShutdown(signal) {
  console.log('');
  console.log(`⚠️ [SHUTDOWN] ${signal} received. Shutting down...`);
  
  try {
    server.close();
    if (mqttService.client) mqttService.disconnect();
    await mongoose.connection.close();
    console.log('👋 [BYE] Goodbye!');
    process.exit(0);
  } catch (error) {
    console.error('❌ [ERROR] Shutdown error:', error);
    process.exit(1);
  }
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// ==================== RUN ====================
console.log('🔧 [BOOT] Starting server...');
startServer().catch(error => {
  console.error('❌ Fatal error during startup:', error);
  process.exit(1);
});

module.exports = { app, server, io };
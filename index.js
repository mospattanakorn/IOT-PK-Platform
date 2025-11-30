require('dotenv').config();

// ==================== VALIDATION ====================
const requiredEnvVars = ['JWT_SECRET', 'MONGODB_URI'];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing required environment variable: ${envVar}`);
    console.error(`⚠️ Please create .env file with all required variables`);
    process.exit(1);
  }
}

// Validate JWT_SECRET strength
if (process.env.JWT_SECRET.length < 32) {
  console.warn('⚠️ WARNING: JWT_SECRET should be at least 32 characters long for security!');
}

// ==================== CONFIGURATION ====================
const config = {
  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiry: process.env.JWT_EXPIRY || '24h',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + '_refresh',
  jwtRefreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',

  // Database
  mongodbUri: process.env.MONGODB_URI,

  // Server
  port: parseInt(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // MQTT
  mqttBrokerUrl: process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883',

  // Frontend
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Rate Limiting
  rateLimit: {
    general: {
      max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
      window: parseInt(process.env.RATE_LIMIT_WINDOW) || 60000 // 1 minute
    },
    auth: {
      max: parseInt(process.env.AUTH_RATE_LIMIT_MAX) || 5,
      window: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW) || 900000 // 15 minutes
    }
  },

  // Security
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 10,
  
  // CORS
  corsOrigins: process.env.CORS_ORIGINS 
    ? process.env.CORS_ORIGINS.split(',').map(origin => origin.trim())
    : [process.env.FRONTEND_URL || 'http://localhost:3000'],

  // Logging
  logLevel: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'development' ? 'debug' : 'info'),

  // Session
  sessionSecret: process.env.SESSION_SECRET || 'your-session-secret-change-in-production',
  sessionExpiry: parseInt(process.env.SESSION_EXPIRY) || 86400000, // 24 hours

  // File Upload
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760, // 10MB

  // Database Options
  dbOptions: {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    minPoolSize: 2
  }
};

// ==================== DISPLAY CONFIG (Development Only) ====================
if (config.nodeEnv === 'development') {
  console.log('='.repeat(60));
  console.log('📋 Configuration Loaded:');
  console.log('='.repeat(60));
  console.log(`Environment: ${config.nodeEnv}`);
  console.log(`Port: ${config.port}`);
  console.log(`MongoDB: ${config.mongodbUri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@')}`);
  console.log(`Frontend: ${config.frontendUrl}`);
  console.log(`MQTT: ${config.mqttBrokerUrl}`);
  console.log(`JWT Expiry: ${config.jwtExpiry}`);
  console.log(`Log Level: ${config.logLevel}`);
  console.log('='.repeat(60));
}

module.exports = config;
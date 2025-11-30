const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true,
    unique: true
  },
  name: String,
  type: String,
  room: String,
  status: {
    type: String,
    enum: ['online', 'offline'],
    default: 'offline'
  },
  sensors: {
    type: Map,
    of: {
      value: mongoose.Schema.Types.Mixed,
      unit: String,
      lastUpdate: Date
    }
  },
  storageConfig: {
    mode: {
      type: String,
      enum: ['interval', 'event', 'both'],
      default: 'interval'
    },
    interval: {
      type: Number,
      default: 60000
    },
    eventThreshold: {
      max: Number,
      min: Number,
      changePercent: Number
    }
  },
  alertRules: {
    type: Map,
    of: {
      enabled: Boolean,
      condition: String,
      value: Number,
      severity: String
    }
  },
  lastSeen: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Device', deviceSchema);
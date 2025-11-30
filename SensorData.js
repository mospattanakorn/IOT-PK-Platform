const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true,
    index: true
  },
  sensorType: {
    type: String,
    required: true,
    index: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  unit: String,
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  storageType: {
    type: String,
    enum: ['interval', 'event'],
    default: 'interval'
  },
  samplesCount: {
    type: Number,
    default: 1
  }
});

sensorDataSchema.index({ deviceId: 1, sensorType: 1, timestamp: -1 });

module.exports = mongoose.model('SensorData', sensorDataSchema);
const mongoose = require('mongoose');

const iotDataSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true,
    index: true
  },
  deviceName: {
    type: String,
    required: true
  },
  deviceType: {
    type: String,
    enum: ['sensor', 'switch', 'camera', 'meter', 'lock', 'speaker'],
    required: true
  },
  room: {
    type: String,
    required: true
  },
  data: {
    temperature: Number,
    humidity: Number,
    voltage: Number,
    current: Number,
    power: Number,
    waterLevel: Number,
    flowRate: Number,
    status: String,
    value: mongoose.Schema.Types.Mixed
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Create compound index for efficient queries
iotDataSchema.index({ deviceId: 1, timestamp: -1 });
iotDataSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('IoTData', iotDataSchema);
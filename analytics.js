const express = require('express');
const router = express.Router();
const SensorData = require('../models/SensorData');
const Device = require('../models/Device');
const { auth } = require('../middleware/auth');

// Get aggregated statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const { deviceId, sensorType, period = 'day' } = req.query;
    
    const match = {};
    if (deviceId) match.deviceId = deviceId;
    if (sensorType) match.sensorType = sensorType;

    // Calculate time range
    const now = new Date();
    let startDate;
    
    switch (period) {
      case 'hour':
        startDate = new Date(now - 60 * 60 * 1000);
        break;
      case 'day':
        startDate = new Date(now - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        startDate = new Date(now - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now - 24 * 60 * 60 * 1000);
    }

    match.timestamp = { $gte: startDate };

    const stats = await SensorData.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            deviceId: '$deviceId',
            sensorType: '$sensorType'
          },
          avg: { $avg: '$value' },
          min: { $min: '$value' },
          max: { $max: '$value' },
          count: { $sum: 1 },
          latest: { $last: '$value' },
          firstTimestamp: { $first: '$timestamp' },
          lastTimestamp: { $last: '$timestamp' }
        }
      },
      { $sort: { '_id.deviceId': 1, '_id.sensorType': 1 } }
    ]);

    res.json({ 
      success: true, 
      data: { 
        stats, 
        period,
        startDate,
        endDate: now
      } 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Get time-series data (for charts)
router.get('/timeseries', auth, async (req, res) => {
  try {
    const { 
      deviceId, 
      sensorType, 
      startDate, 
      endDate,
      interval = 'hour', // 'minute', 'hour', 'day'
      limit = 100
    } = req.query;

    if (!deviceId || !sensorType) {
      return res.status(400).json({
        success: false,
        message: 'deviceId and sensorType are required'
      });
    }

    const match = { deviceId, sensorType };
    
    if (startDate || endDate) {
      match.timestamp = {};
      if (startDate) match.timestamp.$gte = new Date(startDate);
      if (endDate) match.timestamp.$lte = new Date(endDate);
    } else {
      // Default: last 24 hours
      match.timestamp = { 
        $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) 
      };
    }

    // Group by interval
    let groupFormat;
    switch (interval) {
      case 'minute':
        groupFormat = { 
          year: { $year: '$timestamp' },
          month: { $month: '$timestamp' },
          day: { $dayOfMonth: '$timestamp' },
          hour: { $hour: '$timestamp' },
          minute: { $minute: '$timestamp' }
        };
        break;
      case 'hour':
        groupFormat = {
          year: { $year: '$timestamp' },
          month: { $month: '$timestamp' },
          day: { $dayOfMonth: '$timestamp' },
          hour: { $hour: '$timestamp' }
        };
        break;
      case 'day':
        groupFormat = {
          year: { $year: '$timestamp' },
          month: { $month: '$timestamp' },
          day: { $dayOfMonth: '$timestamp' }
        };
        break;
      default:
        groupFormat = {
          year: { $year: '$timestamp' },
          month: { $month: '$timestamp' },
          day: { $dayOfMonth: '$timestamp' },
          hour: { $hour: '$timestamp' }
        };
    }

    const timeseries = await SensorData.aggregate([
      { $match: match },
      {
        $group: {
          _id: groupFormat,
          avg: { $avg: '$value' },
          min: { $min: '$value' },
          max: { $max: '$value' },
          count: { $sum: 1 },
          timestamp: { $first: '$timestamp' }
        }
      },
      { $sort: { 'timestamp': 1 } },
      { $limit: parseInt(limit) }
    ]);

    res.json({ 
      success: true, 
      data: { 
        timeseries,
        interval,
        deviceId,
        sensorType
      } 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Get device summary
router.get('/devices/summary', auth, async (req, res) => {
  try {
    const devices = await Device.find({ status: 'online' });
    const totalDevices = await Device.countDocuments();
    const onlineDevices = devices.length;
    const offlineDevices = totalDevices - onlineDevices;

    // Get data points count for last 24 hours
    const dataPointsCount = await SensorData.countDocuments({
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });

    res.json({
      success: true,
      data: {
        totalDevices,
        onlineDevices,
        offlineDevices,
        dataPointsLast24h: dataPointsCount,
        devices: devices.map(d => ({
          deviceId: d.deviceId,
          name: d.name,
          type: d.type,
          room: d.room,
          lastSeen: d.lastSeen
        }))
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

module.exports = router;
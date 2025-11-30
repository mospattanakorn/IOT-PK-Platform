const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');
const { auth } = require('../middleware/auth'); // ✅ แก้ไขตรงนี้
const { validateDevice, validateAlertRule, validateStorageConfig } = require('../middleware/validation');

// ==================== DEVICE MANAGEMENT ====================

/**
 * @route   GET /api/devices
 * @desc    Get all devices (with optional filters)
 * @access  Private
 * @query   status, type, room
 */
router.get('/', auth, deviceController.getAllDevices); // ✅ แก้ไขตรงนี้

/**
 * @route   GET /api/devices/:deviceId
 * @desc    Get device by ID
 * @access  Private
 */
router.get('/:deviceId', auth, deviceController.getDevice); // ✅ แก้ไขตรงนี้

/**
 * @route   POST /api/devices
 * @desc    Register new device (can be called by ESP32 or manually)
 * @access  Private
 */
router.post('/', auth, validateDevice, deviceController.registerDevice); // ✅ แก้ไขตรงนี้

/**
 * @route   PUT /api/devices/:deviceId
 * @desc    Update device information
 * @access  Private
 */
router.put('/:deviceId', auth, deviceController.updateDevice); // ✅ แก้ไขตรงนี้

/**
 * @route   DELETE /api/devices/:deviceId
 * @desc    Delete device and all its data
 * @access  Private
 */
router.delete('/:deviceId', auth, deviceController.deleteDevice); // ✅ แก้ไขตรงนี้

// ==================== STORAGE CONFIGURATION ====================

/**
 * @route   PUT /api/devices/:deviceId/storage-config
 * @desc    Update storage configuration
 * @access  Private
 * @body    { mode, interval, eventThreshold }
 */
router.put(
  '/:deviceId/storage-config',
  auth, // ✅ แก้ไขตรงนี้
  validateStorageConfig,
  deviceController.updateStorageConfig
);

// ==================== ALERT RULES ====================

/**
 * @route   PUT /api/devices/:deviceId/alert-rules
 * @desc    Update alert rules for a sensor
 * @access  Private
 * @body    { sensorType, rule }
 */
router.put(
  '/:deviceId/alert-rules',
  auth, // ✅ แก้ไขตรงนี้
  validateAlertRule,
  deviceController.updateAlertRules
);

// ==================== DATA & EVENTS ====================

/**
 * @route   GET /api/devices/:deviceId/data
 * @desc    Get sensor data for a device
 * @access  Private
 * @query   sensorType, startDate, endDate, limit, sort
 */
router.get('/:deviceId/data', auth, deviceController.getDeviceSensorData); // ✅ แก้ไขตรงนี้

/**
 * @route   GET /api/devices/:deviceId/events
 * @desc    Get events/alerts for a device
 * @access  Private
 * @query   eventType, severity, startDate, endDate, limit
 */
router.get('/:deviceId/events', auth, deviceController.getDeviceEvents); // ✅ แก้ไขตรงนี้

// ==================== DEVICE CONTROL ====================

/**
 * @route   POST /api/devices/:deviceId/control
 * @desc    Send control command to device via MQTT
 * @access  Private
 * @body    { command, value }
 */
router.post('/:deviceId/control', auth, async (req, res) => { // ✅ แก้ไขตรงนี้
  try {
    const { deviceId } = req.params;
    const { command, value } = req.body;

    const mqttService = require('../services/mqttService');
    mqttService.sendControl(deviceId, command, value);

    res.json({
      success: true,
      message: `Command sent to ${deviceId}`,
      data: { command, value }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to send command'
    });
  }
});

module.exports = router;
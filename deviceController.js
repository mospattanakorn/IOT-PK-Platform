const Device = require('../models/Device');
const SensorData = require('../models/SensorData');
const EventLog = require('../models/EventLog');
const logger = require('../utils/logger');

// ==================== GET ALL DEVICES ====================
exports.getAllDevices = async (req, res) => {
  try {
    const { status, type, room } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (room) query.room = room;
    
    const devices = await Device.find(query).sort({ lastSeen: -1 });
    
    logger.info('Get all devices', { 
      count: devices.length,
      filters: query 
    });
    
    res.json({
      success: true,
      data: { devices }
    });
  } catch (error) {
    logger.error('Failed to get devices', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถดึงข้อมูล devices ได้',
      error: error.message
    });
  }
};

// ==================== GET DEVICE BY ID ====================
exports.getDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;
    
    const device = await Device.findOne({ deviceId });
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบ device นี้'
      });
    }
    
    res.json({
      success: true,
      data: { device }
    });
  } catch (error) {
    logger.error('Failed to get device', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถดึงข้อมูล device ได้'
    });
  }
};

// ==================== REGISTER NEW DEVICE ====================
exports.registerDevice = async (req, res) => {
  try {
    const { deviceId, name, type, room, firmware, capabilities } = req.body;
    
    // ตรวจสอบว่ามี device นี้อยู่แล้วหรือไม่
    let device = await Device.findOne({ deviceId });
    
    if (device) {
      // ถ้ามีแล้ว -> อัปเดตข้อมูล
      device.name = name || device.name;
      device.type = type || device.type;
      device.room = room || device.room;
      device.status = 'online';
      device.lastSeen = new Date();
      
      await device.save();
      
      logger.info('Device reconnected', { deviceId });
      
      return res.json({
        success: true,
        message: 'Device reconnected',
        data: { device }
      });
    }
    
    // ถ้ายังไม่มี -> สร้างใหม่
    device = await Device.create({
      deviceId,
      name: name || deviceId,
      type: type || 'sensor',
      room: room || 'Unknown',
      status: 'online',
      lastSeen: new Date(),
      sensors: new Map(),
      storageConfig: {
        mode: 'interval',
        interval: 60000,  // 1 minute
        eventThreshold: {
          changePercent: 10
        }
      },
      alertRules: new Map()
    });
    
    // บันทึก event log
    await EventLog.create({
      deviceId,
      eventType: 'status_change',
      severity: 'info',
      message: `Device ${name} registered`,
      data: { firmware, capabilities },
      timestamp: new Date()
    });
    
    logger.info('New device registered', { deviceId, name, type });
    
    res.status(201).json({
      success: true,
      message: 'Device registered successfully',
      data: { device }
    });
    
  } catch (error) {
    logger.error('Failed to register device', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถลงทะเบียน device ได้'
    });
  }
};

// ==================== UPDATE DEVICE ====================
exports.updateDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { name, type, room } = req.body;
    
    const device = await Device.findOneAndUpdate(
      { deviceId },
      { 
        $set: { name, type, room }
      },
      { new: true }
    );
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบ device นี้'
      });
    }
    
    logger.info('Device updated', { deviceId });
    
    res.json({
      success: true,
      message: 'อัปเดต device สำเร็จ',
      data: { device }
    });
    
  } catch (error) {
    logger.error('Failed to update device', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถอัปเดต device ได้'
    });
  }
};

// ==================== DELETE DEVICE ====================
exports.deleteDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;
    
    // ลบ device
    const device = await Device.findOneAndDelete({ deviceId });
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบ device นี้'
      });
    }
    
    // ลบข้อมูล sensor ที่เกี่ยวข้อง
    await SensorData.deleteMany({ deviceId });
    await EventLog.deleteMany({ deviceId });
    
    logger.info('Device deleted', { deviceId });
    
    res.json({
      success: true,
      message: `ลบ device ${device.name} สำเร็จ`
    });
    
  } catch (error) {
    logger.error('Failed to delete device', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถลบ device ได้'
    });
  }
};

// ==================== UPDATE STORAGE CONFIG ====================
exports.updateStorageConfig = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { mode, interval, eventThreshold } = req.body;
    
    const device = await Device.findOne({ deviceId });
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบ device นี้'
      });
    }
    
    // อัปเดต storage config
    device.storageConfig = {
      mode: mode || device.storageConfig.mode,
      interval: interval || device.storageConfig.interval,
      eventThreshold: eventThreshold || device.storageConfig.eventThreshold
    };
    
    await device.save();
    
    logger.info('Storage config updated', { deviceId, config: device.storageConfig });
    
    res.json({
      success: true,
      message: 'อัปเดตการตั้งค่าการเก็บข้อมูลสำเร็จ',
      data: { device }
    });
    
  } catch (error) {
    logger.error('Failed to update storage config', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถอัปเดตการตั้งค่าได้'
    });
  }
};

// ==================== UPDATE ALERT RULES ====================
exports.updateAlertRules = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { sensorType, rule } = req.body;
    
    // Validate rule
    if (!sensorType || !rule) {
      return res.status(400).json({
        success: false,
        message: 'กรุณาระบุ sensorType และ rule'
      });
    }
    
    if (!['greater', 'less', 'equal', 'range'].includes(rule.condition)) {
      return res.status(400).json({
        success: false,
        message: 'เงื่อนไขไม่ถูกต้อง (greater, less, equal, range)'
      });
    }
    
    const device = await Device.findOne({ deviceId });
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบ device นี้'
      });
    }
    
    // อัปเดต alert rule
    if (!device.alertRules) {
      device.alertRules = new Map();
    }
    
    device.alertRules.set(sensorType, {
      enabled: rule.enabled !== undefined ? rule.enabled : true,
      condition: rule.condition,
      value: rule.value,
      maxValue: rule.maxValue,  // สำหรับ range
      severity: rule.severity || 'warning',
      message: rule.message || `Alert for ${sensorType}`
    });
    
    await device.save();
    
    logger.info('Alert rule updated', { deviceId, sensorType, rule });
    
    res.json({
      success: true,
      message: 'อัปเดตกฎการแจ้งเตือนสำเร็จ',
      data: { device }
    });
    
  } catch (error) {
    logger.error('Failed to update alert rules', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถอัปเดตกฎการแจ้งเตือนได้'
    });
  }
};

// ==================== GET DEVICE SENSOR DATA ====================
exports.getDeviceSensorData = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { 
      sensorType, 
      startDate, 
      endDate,
      limit = 100,
      sort = 'desc'
    } = req.query;
    
    const query = { deviceId };
    
    if (sensorType) {
      query.sensorType = sensorType;
    }
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    
    const sortOrder = sort === 'asc' ? 1 : -1;
    
    const data = await SensorData.find(query)
      .sort({ timestamp: sortOrder })
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      data: { 
        count: data.length,
        data 
      }
    });
    
  } catch (error) {
    logger.error('Failed to get sensor data', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถดึงข้อมูล sensor ได้'
    });
  }
};

// ==================== GET DEVICE EVENTS ====================
exports.getDeviceEvents = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { 
      eventType, 
      severity,
      startDate,
      endDate,
      limit = 50
    } = req.query;
    
    const query = { deviceId };
    
    if (eventType) query.eventType = eventType;
    if (severity) query.severity = severity;
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    
    const events = await EventLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      data: { 
        count: events.length,
        events 
      }
    });
    
  } catch (error) {
    logger.error('Failed to get events', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถดึงข้อมูล events ได้'
    });
  }
};
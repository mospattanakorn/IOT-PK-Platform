const mqtt = require('mqtt');
const Device = require('../models/Device');
const SensorData = require('../models/SensorData');
const EventLog = require('../models/EventLog');
const logger = require('../utils/logger');

class MQTTService {
  constructor() {
    this.client = null;
    this.io = null;
    this.dataBuffer = new Map();
    this.lastValues = new Map();
    this.alertCooldown = new Map();
    this._updateTimers = {};
  }

  connect(brokerUrl = 'mqtt://localhost:1883') {
    this.client = mqtt.connect(brokerUrl, {
      clientId: `iot_backend_${Math.random().toString(16).slice(3)}`,
      clean: true,
      reconnectPeriod: 1000
    });

    this.client.on('connect', () => {
      logger.info('✅ Connected to MQTT Broker');
      
      // Subscribe to all device topics
      this.client.subscribe('home/devices/+/+', (err) => {
        if (!err) {
          logger.info('📡 Subscribed to all device topics');
        }
      });
    });

    this.client.on('message', (topic, message) => {
      this.handleMessage(topic, message);
    });

    this.client.on('error', (error) => {
      logger.error('❌ MQTT Error:', error);
    });
  }

  setSocketIO(io) {
    this.io = io;
  }

  // ==================== HANDLE MESSAGE ====================
  async handleMessage(topic, message) {
    try {
      const parts = topic.split('/');
      if (parts.length !== 4) return;

      const deviceId = parts[2];
      const action = parts[3];
      
      logger.debug(`📥 MQTT: ${topic}`, { deviceId, action });

      // Parse message
      let data;
      try {
        data = JSON.parse(message.toString());
      } catch (e) {
        data = { value: message.toString() };
      }

      // Handle different actions
      switch (action) {
        case 'register':
          await this.handleRegister(deviceId, data);
          break;
        
        case 'status':
          await this.handleStatus(deviceId, data);
          break;
        
        case 'data':
          await this.handleMultiSensorData(deviceId, data);
          break;
        
        default:
          // Single sensor data (temperature, humidity, etc.)
          await this.handleSingleSensorData(deviceId, action, data);
          break;
      }
      
    } catch (error) {
      logger.error('Error handling MQTT message:', error);
    }
  }

  // ==================== HANDLE REGISTER ====================
  async handleRegister(deviceId, data) {
    try {
      logger.info(`📝 Device registration: ${deviceId}`, data);

      // ตรวจสอบว่ามี device อยู่แล้วหรือไม่
      let device = await Device.findOne({ deviceId });

      if (device) {
        // อัปเดตข้อมูล
        device.name = data.name || device.name;
        device.type = data.type || device.type;
        device.room = data.room || device.room;
        device.status = 'online';
        device.lastSeen = new Date();
        await device.save();
        
        logger.info(`♻️ Device reconnected: ${deviceId}`);
      } else {
        // สร้างใหม่
        device = await Device.create({
          deviceId,
          name: data.name || deviceId,
          type: data.type || 'sensor',
          room: data.room || 'Unknown',
          status: 'online',
          lastSeen: new Date(),
          sensors: new Map(),
          storageConfig: {
            mode: 'interval',
            interval: 60000,
            eventThreshold: {
              changePercent: 10
            }
          },
          alertRules: new Map()
        });

        // บันทึก event
        await EventLog.create({
          deviceId,
          eventType: 'status_change',
          severity: 'info',
          message: `New device registered: ${data.name}`,
          data: { 
            firmware: data.firmware,
            capabilities: data.capabilities 
          }
        });

        logger.info(`✅ New device registered: ${deviceId}`);
      }

      // ส่งไป Frontend
      if (this.io) {
        this.io.emit('device:registered', {
          deviceId,
          device: device.toObject()
        });
      }

    } catch (error) {
      logger.error('Error handling device registration:', error);
    }
  }

  // ==================== HANDLE STATUS ====================
  async handleStatus(deviceId, data) {
    try {
      const device = await Device.findOne({ deviceId });
      
      if (!device) {
        logger.warn(`Device not found: ${deviceId}. Auto-registering...`);
        await this.handleRegister(deviceId, { name: deviceId });
        return;
      }

      // อัปเดตสถานะ
      const oldStatus = device.status;
      device.status = data.status || 'online';
      device.lastSeen = new Date();
      await device.save();

      // ถ้าเปลี่ยนสถานะ -> บันทึก event
      if (oldStatus !== device.status) {
        await EventLog.create({
          deviceId,
          eventType: 'status_change',
          severity: device.status === 'online' ? 'info' : 'warning',
          message: `Device ${device.status === 'online' ? 'came online' : 'went offline'}`,
          data: {
            oldStatus,
            newStatus: device.status,
            uptime: data.uptime,
            rssi: data.rssi
          }
        });

        logger.info(`📊 Device status changed: ${deviceId} -> ${device.status}`);
      }

      // ส่งไป Frontend
      if (this.io) {
        this.io.emit('device:status', {
          deviceId,
          status: device.status,
          lastSeen: device.lastSeen,
          uptime: data.uptime,
          rssi: data.rssi,
          battery: data.battery
        });
      }

    } catch (error) {
      logger.error('Error handling status:', error);
    }
  }

  // ==================== HANDLE MULTI SENSOR DATA ====================
  async handleMultiSensorData(deviceId, data) {
    try {
      if (!data.sensors) {
        logger.warn('Invalid data format - missing sensors object');
        return;
      }

      const device = await Device.findOne({ deviceId });
      if (!device) {
        logger.warn(`Device not found: ${deviceId}`);
        return;
      }

      // วนลูปแต่ละ sensor
      for (const [sensorType, sensorData] of Object.entries(data.sensors)) {
        const dataPoint = {
          deviceId,
          sensorType,
          value: sensorData.value,
          unit: sensorData.unit || this.getDefaultUnit(sensorType),
          timestamp: new Date(data.timestamp) || new Date()
        };

        // บันทึกค่าล่าสุด
        this.lastValues.set(`${deviceId}-${sensorType}`, dataPoint);

        // ส่งไป Frontend (Real-time)
        if (this.io) {
          this.io.emit('sensor:update', dataPoint);
          this.io.emit(`sensor:${deviceId}`, dataPoint);
        }

        // อัปเดต device sensors
        await this.updateDeviceStatus(deviceId, sensorType, dataPoint);

        // เก็บข้อมูล
        await this.storeData(deviceId, dataPoint);

        // ตรวจสอบ alert
        await this.checkAlertsWithCooldown(deviceId, sensorType, dataPoint);
      }

    } catch (error) {
      logger.error('Error handling multi sensor data:', error);
    }
  }

  // ==================== HANDLE SINGLE SENSOR DATA ====================
  async handleSingleSensorData(deviceId, sensorType, data) {
    try {
      const dataPoint = {
        deviceId,
        sensorType,
        value: data.value,
        unit: data.unit || this.getDefaultUnit(sensorType),
        timestamp: new Date(data.timestamp) || new Date()
      };

      // เก็บค่าล่าสุด
      this.lastValues.set(`${deviceId}-${sensorType}`, dataPoint);

      // ส่งไป Frontend
      if (this.io) {
        this.io.emit('sensor:update', dataPoint);
        this.io.emit(`sensor:${deviceId}`, dataPoint);
      }

      // อัปเดต device
      await this.updateDeviceStatus(deviceId, sensorType, dataPoint);

      // เก็บข้อมูล
      await this.storeData(deviceId, dataPoint);

      // ตรวจสอบ alert
      await this.checkAlertsWithCooldown(deviceId, sensorType, dataPoint);

    } catch (error) {
      logger.error('Error handling single sensor data:', error);
    }
  }

  // ==================== UPDATE DEVICE STATUS ====================
  async updateDeviceStatus(deviceId, sensorType, dataPoint) {
    try {
      await Device.findOneAndUpdate(
        { deviceId },
        {
          $set: {
            [`sensors.${sensorType}.value`]: dataPoint.value,
            [`sensors.${sensorType}.unit`]: dataPoint.unit,
            [`sensors.${sensorType}.lastUpdate`]: dataPoint.timestamp,
            status: 'online',
            lastSeen: dataPoint.timestamp
          }
        },
        { upsert: true, new: true }
      );
    } catch (error) {
      logger.error('Error updating device status:', error);
    }
  }

  // ==================== STORE DATA ====================
  async storeData(deviceId, dataPoint) {
    try {
      const device = await Device.findOne({ deviceId });
      if (!device) return;

      const storageConfig = device.storageConfig || {
        mode: 'interval',
        interval: 60000
      };

      // Event-based storage
      if (storageConfig.mode === 'event' || storageConfig.mode === 'both') {
        const shouldStore = await this.checkEventCondition(
          deviceId,
          dataPoint,
          storageConfig.eventThreshold
        );

        if (shouldStore) {
          await this.saveToDatabase(deviceId, dataPoint, 'event');
        }
      }

      // Interval-based storage
      if (storageConfig.mode === 'interval' || storageConfig.mode === 'both') {
        this.bufferData(deviceId, dataPoint, storageConfig.interval);
      }

    } catch (error) {
      logger.error('Error storing data:', error);
    }
  }

  bufferData(deviceId, dataPoint, interval) {
    const key = `${deviceId}-${dataPoint.sensorType}`;

    if (!this.dataBuffer.has(key)) {
      this.dataBuffer.set(key, {
        data: [],
        timer: null
      });
    }

    const buffer = this.dataBuffer.get(key);
    buffer.data.push(dataPoint);

    if (!buffer.timer) {
      buffer.timer = setTimeout(async () => {
        await this.flushBuffer(key);
      }, interval);
    }
  }

  async flushBuffer(key) {
    const buffer = this.dataBuffer.get(key);
    if (!buffer || buffer.data.length === 0) return;

    try {
      const [deviceId, sensorType] = key.split('-');

      // คำนวณค่าเฉลี่ย
      const avgValue = buffer.data.reduce((sum, d) => sum + d.value, 0) / buffer.data.length;

      const dataPoint = {
        deviceId,
        sensorType,
        value: avgValue,
        unit: buffer.data[0].unit,
        timestamp: new Date(),
        samplesCount: buffer.data.length
      };

      await this.saveToDatabase(deviceId, dataPoint, 'interval');

      // Clear buffer
      buffer.data = [];
      buffer.timer = null;

    } catch (error) {
      logger.error('Error flushing buffer:', error);
    }
  }

  async saveToDatabase(deviceId, dataPoint, storageType) {
    try {
      await SensorData.create({
        deviceId,
        sensorType: dataPoint.sensorType,
        value: dataPoint.value,
        unit: dataPoint.unit,
        timestamp: dataPoint.timestamp,
        storageType,
        samplesCount: dataPoint.samplesCount || 1
      });

      logger.debug(`💾 Saved ${storageType}: ${deviceId}/${dataPoint.sensorType} = ${dataPoint.value}`);
    } catch (error) {
      logger.error('Error saving to database:', error);
    }
  }

  async checkEventCondition(deviceId, dataPoint, threshold) {
    if (!threshold) return false;

    // ตรวจสอบ max/min
    if (threshold.max && dataPoint.value > threshold.max) return true;
    if (threshold.min && dataPoint.value < threshold.min) return true;

    // ตรวจสอบการเปลี่ยนแปลง
    if (threshold.changePercent) {
      const lastData = await SensorData.findOne({
        deviceId,
        sensorType: dataPoint.sensorType
      }).sort({ timestamp: -1 });

      if (lastData) {
        const changePercent = Math.abs(
          (dataPoint.value - lastData.value) / lastData.value * 100
        );
        if (changePercent > threshold.changePercent) return true;
      }
    }

    return false;
  }

  // ==================== CHECK ALERTS ====================
  async checkAlertsWithCooldown(deviceId, sensorType, dataPoint) {
    const cooldownKey = `alert-${deviceId}-${sensorType}`;
    const lastAlert = this.alertCooldown.get(cooldownKey);

    // Cooldown 5 นาที
    if (lastAlert && Date.now() - lastAlert < 5 * 60 * 1000) {
      return;
    }

    const alerted = await this.checkAlerts(deviceId, sensorType, dataPoint);

    if (alerted) {
      this.alertCooldown.set(cooldownKey, Date.now());
    }
  }

  async checkAlerts(deviceId, sensorType, dataPoint) {
    const device = await Device.findOne({ deviceId });
    if (!device || !device.alertRules) return false;

    const rule = device.alertRules.get(sensorType);
    if (!rule || !rule.enabled) return false;

    let shouldAlert = false;
    let alertMessage = '';

    switch (rule.condition) {
      case 'greater':
        if (dataPoint.value > rule.value) {
          shouldAlert = true;
          alertMessage = `⚠️ ${sensorType} สูงเกินไป: ${dataPoint.value}${dataPoint.unit} (> ${rule.value})`;
        }
        break;

      case 'less':
        if (dataPoint.value < rule.value) {
          shouldAlert = true;
          alertMessage = `⚠️ ${sensorType} ต่ำเกินไป: ${dataPoint.value}${dataPoint.unit} (< ${rule.value})`;
        }
        break;

      case 'equal':
        if (dataPoint.value === rule.value) {
          shouldAlert = true;
          alertMessage = `ℹ️ ${sensorType} เท่ากับ: ${dataPoint.value}${dataPoint.unit}`;
        }
        break;

      case 'range':
        if (dataPoint.value < rule.value || dataPoint.value > rule.maxValue) {
          shouldAlert = true;
          alertMessage = `⚠️ ${sensorType} นอกช่วง: ${dataPoint.value}${dataPoint.unit} (${rule.value}-${rule.maxValue})`;
        }
        break;
    }

    if (shouldAlert) {
      await EventLog.create({
        deviceId,
        eventType: 'alert',
        severity: rule.severity || 'warning',
        message: rule.message || alertMessage,
        data: dataPoint,
        timestamp: new Date()
      });

      if (this.io) {
        this.io.emit('alert:new', {
          deviceId,
          sensorType,
          message: rule.message || alertMessage,
          severity: rule.severity,
          value: dataPoint.value,
          unit: dataPoint.unit,
          timestamp: new Date()
        });
      }

      logger.warn(`🚨 Alert: ${alertMessage}`);
      return true;
    }

    return false;
  }

  getDefaultUnit(sensorType) {
    const units = {
      temperature: '°C',
      humidity: '%',
      pressure: 'hPa',
      water: 'L',
      voltage: 'V',
      current: 'A',
      power: 'W',
      light: 'lux',
      co2: 'ppm'
    };
    return units[sensorType] || '';
  }

  // ==================== CONTROL DEVICE ====================
  sendControl(deviceId, command, value) {
    const topic = `home/devices/${deviceId}/control`;
    const message = JSON.stringify({ command, value, timestamp: Date.now() });

    if (this.client) {
      this.client.publish(topic, message);
      logger.info(`📤 Control sent to ${deviceId}: ${command} = ${value}`);
    }
  }

  // ==================== CLEANUP ====================
  cleanup() {
    const now = Date.now();

    // Clear old lastValues
    for (const [key, value] of this.lastValues.entries()) {
      if (now - value.timestamp > 60 * 60 * 1000) {
        this.lastValues.delete(key);
      }
    }

    // Clear old alert cooldowns
    for (const [key, timestamp] of this.alertCooldown.entries()) {
      if (now - timestamp > 60 * 60 * 1000) {
        this.alertCooldown.delete(key);
      }
    }

    logger.debug('🧹 MQTT Service cleanup completed');
  }

  publish(topic, message) {
    if (this.client) {
      this.client.publish(topic, message);
      logger.debug(`📤 Published: ${topic}`);
    }
  }

  disconnect() {
    if (this.client) {
      this.client.end();
      logger.info('🔌 Disconnected from MQTT Broker');
    }
  }
}

module.exports = new MQTTService();
const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger');

// ==================== VALIDATION ERROR HANDLER ====================
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn('Validation failed', { errors: errors.array() });
    return res.status(400).json({
      success: false,
      message: 'ข้อมูลไม่ถูกต้อง',
      errors: errors.array()
    });
  }
  next();
};

// ==================== AUTH VALIDATION ====================

// Register validation
const validateRegister = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('รูปแบบอีเมลไม่ถูกต้อง'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('รหัสผ่านต้องมีตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ และตัวเลข'),
  
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('ชื่อต้องมีความยาว 2-50 ตัวอักษร'),
  
  validate
];

// Login validation
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('รูปแบบอีเมลไม่ถูกต้อง'),
  
  body('password')
    .notEmpty()
    .withMessage('กรุณาระบุรหัสผ่าน'),
  
  validate
];

// Change password validation
const validateChangePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('กรุณาระบุรหัสผ่านปัจจุบัน'),
  
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('รหัสผ่านต้องมีตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ และตัวเลข'),
  
  validate
];

// ==================== DEVICE VALIDATION ====================

// Device registration/creation
const validateDevice = [
  body('deviceId')
    .trim()
    .notEmpty()
    .withMessage('กรุณาระบุ Device ID')
    .matches(/^[a-zA-Z0-9-_]+$/)
    .withMessage('Device ID ต้องเป็นตัวอักษร ตัวเลข - หรือ _ เท่านั้น'),
  
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('ชื่อ device ต้องมีความยาว 1-100 ตัวอักษร'),
  
  body('type')
    .optional()
    .isIn(['sensor', 'actuator', 'gateway', 'controller'])
    .withMessage('ประเภท device ไม่ถูกต้อง'),
  
  body('room')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('ชื่อห้องต้องไม่เกิน 50 ตัวอักษร'),
  
  validate
];

// ==================== ALERT RULE VALIDATION ====================

const validateAlertRule = [
  body('sensorType')
    .trim()
    .notEmpty()
    .withMessage('กรุณาระบุประเภท sensor'),
  
  body('rule.enabled')
    .optional()
    .isBoolean()
    .withMessage('enabled ต้องเป็น true/false'),
  
  body('rule.condition')
    .isIn(['greater', 'less', 'equal', 'range'])
    .withMessage('เงื่อนไขต้องเป็น greater, less, equal หรือ range'),
  
  body('rule.value')
    .isNumeric()
    .withMessage('ค่า value ต้องเป็นตัวเลข'),
  
  body('rule.maxValue')
    .optional()
    .isNumeric()
    .withMessage('ค่า maxValue ต้องเป็นตัวเลข'),
  
  body('rule.severity')
    .optional()
    .isIn(['info', 'warning', 'critical'])
    .withMessage('severity ต้องเป็น info, warning หรือ critical'),
  
  body('rule.message')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('ข้อความต้องไม่เกิน 200 ตัวอักษร'),
  
  // Custom validation for range condition
  body('rule').custom((rule) => {
    if (rule.condition === 'range' && !rule.maxValue) {
      throw new Error('กรุณาระบุ maxValue สำหรับเงื่อนไข range');
    }
    if (rule.condition === 'range' && rule.value >= rule.maxValue) {
      throw new Error('value ต้องน้อยกว่า maxValue');
    }
    return true;
  }),
  
  validate
];

// ==================== STORAGE CONFIG VALIDATION ====================

const validateStorageConfig = [
  body('mode')
    .isIn(['interval', 'event', 'both'])
    .withMessage('โหมดต้องเป็น interval, event หรือ both'),
  
  body('interval')
    .optional()
    .isInt({ min: 1000, max: 86400000 })
    .withMessage('interval ต้องอยู่ระหว่าง 1000-86400000 ms (1 วินาที - 1 วัน)'),
  
  body('eventThreshold.changePercent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('changePercent ต้องอยู่ระหว่าง 0-100'),
  
  body('eventThreshold.max')
    .optional()
    .isNumeric()
    .withMessage('max ต้องเป็นตัวเลข'),
  
  body('eventThreshold.min')
    .optional()
    .isNumeric()
    .withMessage('min ต้องเป็นตัวเลข'),
  
  // Custom validation
  body('eventThreshold').custom((threshold) => {
    if (threshold && threshold.min !== undefined && threshold.max !== undefined) {
      if (threshold.min >= threshold.max) {
        throw new Error('min ต้องน้อยกว่า max');
      }
    }
    return true;
  }),
  
  validate
];

// ==================== SENSOR DATA VALIDATION ====================

const validateSensorData = [
  body('deviceId')
    .trim()
    .notEmpty()
    .withMessage('กรุณาระบุ Device ID'),
  
  body('sensorType')
    .trim()
    .notEmpty()
    .withMessage('กรุณาระบุประเภท sensor'),
  
  body('value')
    .isNumeric()
    .withMessage('ค่า value ต้องเป็นตัวเลข'),
  
  body('unit')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('หน่วยต้องไม่เกิน 20 ตัวอักษร'),
  
  body('timestamp')
    .optional()
    .isISO8601()
    .withMessage('รูปแบบ timestamp ไม่ถูกต้อง'),
  
  validate
];

// ==================== PROFILE UPDATE VALIDATION ====================

const validateProfileUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('ชื่อต้องมีความยาว 2-50 ตัวอักษร'),
  
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('รูปแบบอีเมลไม่ถูกต้อง'),
  
  validate
];

// ==================== QUERY PARAMETER SANITIZERS ====================

// สำหรับ sanitize query parameters
const sanitizeQuery = (req, res, next) => {
  // Remove any potentially dangerous characters
  Object.keys(req.query).forEach(key => {
    if (typeof req.query[key] === 'string') {
      req.query[key] = req.query[key].replace(/[<>]/g, '');
    }
  });
  next();
};

// ==================== CUSTOM VALIDATORS ====================

// Validate date range
const validateDateRange = (req, res, next) => {
  const { startDate, endDate } = req.query;
  
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'รูปแบบวันที่ไม่ถูกต้อง'
      });
    }
    
    if (start > end) {
      return res.status(400).json({
        success: false,
        message: 'วันที่เริ่มต้นต้องน้อยกว่าวันที่สิ้นสุด'
      });
    }
  }
  
  next();
};

// Validate pagination
const validatePagination = (req, res, next) => {
  const { page, limit } = req.query;
  
  if (page && (isNaN(page) || parseInt(page) < 1)) {
    return res.status(400).json({
      success: false,
      message: 'หมายเลขหน้าไม่ถูกต้อง'
    });
  }
  
  if (limit && (isNaN(limit) || parseInt(limit) < 1 || parseInt(limit) > 1000)) {
    return res.status(400).json({
      success: false,
      message: 'จำนวนรายการต่อหน้าต้องอยู่ระหว่าง 1-1000'
    });
  }
  
  next();
};

// ==================== EXPORTS ====================
// ✅ เพิ่ม exports ให้ครบ

module.exports = {
  // Main validator
  validate,
  
  // Auth validators
  validateRegister,
  validateLogin,
  validateChangePassword,
  
  // Alias for backward compatibility
  registerValidation: validateRegister,
  loginValidation: validateLogin,
  
  // Device validators
  validateDevice,
  
  // Alert validators
  validateAlertRule,
  
  // Storage validators
  validateStorageConfig,
  
  // Sensor data validators
  validateSensorData,
  
  // Profile validators
  validateProfileUpdate,
  
  // Query sanitizers
  sanitizeQuery,
  validateDateRange,
  validatePagination
};
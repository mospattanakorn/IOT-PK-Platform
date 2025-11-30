const User = require('../models/User');
const jwt = require('jsonwebtoken');
const ActivityLog = require('../models/ActivityLog');
const config = require('../config');
const logger = require('../utils/logger');

// ✅ Token generator
const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { id: userId, type: 'access' },
    config.jwtSecret,
    { expiresIn: config.jwtExpiry }
  );
  
  const refreshToken = jwt.sign(
    { id: userId, type: 'refresh' },
    config.jwtRefreshSecret,
    { expiresIn: config.jwtRefreshExpiry }
  );
  
  return { accessToken, refreshToken };
};

// ✅ Register
exports.register = async (req, res) => {
  try {
    const { username, email, password, fullName, role } = req.body;

    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email 
          ? 'อีเมลนี้ถูกใช้งานแล้ว' 
          : 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว'
      });
    }

    const user = await User.create({
      username,
      email,
      password,
      fullName,
      role: role || 'user'
    });

    const tokens = generateTokens(user._id);

    await ActivityLog.create({
      userId: user._id,
      action: 'register',
      details: { email, username },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    logger.info('✅ User registered', { userId: user._id, email });

    // ✅ FIXED: ส่ง token และ accessToken
    res.status(201).json({
      success: true,
      message: 'สมัครสมาชิกสำเร็จ',
      data: {
        token: tokens.accessToken,          // ✅ Frontend ต้องการ
        accessToken: tokens.accessToken,    // ✅ Compatibility
        refreshToken: tokens.refreshToken,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          isActive: user.isActive
        }
      }
    });
  } catch (error) {
    logger.error('❌ Registration failed', { error: error.message, stack: error.stack });
    
    let errorMessage = 'การสมัครสมาชิกล้มเหลว';
    if (error.code === 11000) {
      errorMessage = 'อีเมลหรือชื่อผู้ใช้นี้ถูกใช้งานแล้ว';
    }
    
    res.status(500).json({
      success: false,
      message: errorMessage,
      error: config.nodeEnv === 'development' ? error.message : undefined
    });
  }
};

// ✅ Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'บัญชีนี้ถูกปิดการใช้งาน กรุณาติดต่อผู้ดูแลระบบ'
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
      });
    }

    const tokens = generateTokens(user._id);

    user.lastLogin = new Date();
    await user.save();

    await ActivityLog.create({
      userId: user._id,
      action: 'login',
      details: { email },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    logger.info('✅ User logged in', { userId: user._id, email });

    // ✅ FIXED: ส่ง token และ accessToken
    res.json({
      success: true,
      message: 'เข้าสู่ระบบสำเร็จ',
      data: {
        token: tokens.accessToken,          // ✅ Frontend ต้องการ
        accessToken: tokens.accessToken,    // ✅ Compatibility
        refreshToken: tokens.refreshToken,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          isActive: user.isActive
        }
      }
    });
  } catch (error) {
    logger.error('❌ Login failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'เข้าสู่ระบบล้มเหลว',
      error: config.nodeEnv === 'development' ? error.message : undefined
    });
  }
};

// ✅ Refresh Token
exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
    }
    
    const decoded = jwt.verify(refreshToken, config.jwtRefreshSecret);
    
    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token type'
      });
    }
    
    const user = await User.findById(decoded.id);
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }
    
    const tokens = generateTokens(user._id);
    
    logger.info('✅ Token refreshed', { userId: user._id });
    
    res.json({
      success: true,
      data: {
        token: tokens.accessToken,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken
      }
    });
  } catch (error) {
    logger.error('❌ Refresh token failed', { error: error.message });
    res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token'
    });
  }
};

// ✅ Get Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    logger.error('❌ Get profile failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get profile'
    });
  }
};

// ✅ Logout
exports.logout = async (req, res) => {
  try {
    await ActivityLog.create({
      userId: req.user._id,
      action: 'logout',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    logger.info('✅ User logged out', { userId: req.user._id });

    res.json({
      success: true,
      message: 'ออกจากระบบสำเร็จ'
    });
  } catch (error) {
    logger.error('❌ Logout failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
};
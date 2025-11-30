const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const logger = require('../utils/logger');

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    
    logger.info('Get all users', { 
      count: users.length, 
      requestedBy: req.user._id 
    });
    
    res.json({
      success: true,
      data: { users }
    });
  } catch (error) {
    logger.error('Failed to get users', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถดึงข้อมูลผู้ใช้ได้',
      error: error.message
    });
  }
};

// ✅ FIX: Update user role - เพิ่มการป้องกันเปลี่ยน role ของ admin คนสุดท้าย
exports.updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    // Validate role
    if (!['admin', 'user', 'viewer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'บทบาทไม่ถูกต้อง (ต้องเป็น admin, user หรือ viewer)'
      });
    }

    // ค้นหา user ที่จะถูกเปลี่ยน role
    const targetUser = await User.findById(userId);
    
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบผู้ใช้นี้ในระบบ'
      });
    }

    // ✅ ป้องกันเปลี่ยน role ของตัวเอง
    if (targetUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'ไม่สามารถเปลี่ยนบทบาทของตัวเองได้'
      });
    }

    // ✅ ป้องกันเปลี่ยน role ของ admin คนสุดท้าย
    if (targetUser.role === 'admin' && role !== 'admin') {
      const activeAdminCount = await User.countDocuments({ 
        role: 'admin', 
        isActive: true 
      });
      
      if (activeAdminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: '⚠️ ไม่สามารถเปลี่ยนบทบาทของ Admin คนสุดท้ายได้\n\nระบบต้องมี Admin อย่างน้อย 1 คนที่ active อยู่เสมอ'
        });
      }
    }

    // อัปเดต role
    targetUser.role = role;
    await targetUser.save();

    // บันทึก activity log
    await ActivityLog.create({
      userId: req.user._id,
      action: 'user_update',
      details: { 
        targetUserId: userId,
        targetUsername: targetUser.username,
        oldRole: targetUser.role,
        newRole: role 
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    logger.info('User role updated', { 
      adminId: req.user._id,
      targetUserId: userId,
      newRole: role 
    });

    res.json({
      success: true,
      message: `เปลี่ยนบทบาทของ ${targetUser.fullName} เป็น ${role} สำเร็จ`,
      data: { 
        user: {
          id: targetUser._id,
          username: targetUser.username,
          email: targetUser.email,
          fullName: targetUser.fullName,
          role: targetUser.role,
          isActive: targetUser.isActive
        }
      }
    });
  } catch (error) {
    logger.error('Failed to update user role', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถเปลี่ยนบทบาทได้',
      error: error.message
    });
  }
};

// ✅ FIX: Toggle user active status - เพิ่มการป้องกัน deactivate admin คนสุดท้าย
exports.toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบผู้ใช้นี้ในระบบ'
      });
    }

    // ✅ ป้องกันปิดการใช้งานตัวเอง
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'ไม่สามารถปิดการใช้งานบัญชีของตัวเองได้'
      });
    }

    // ✅ ป้องกันปิดการใช้งาน admin คนสุดท้าย
    if (user.role === 'admin' && user.isActive) {
      const activeAdminCount = await User.countDocuments({ 
        role: 'admin', 
        isActive: true 
      });
      
      if (activeAdminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: '⚠️ ไม่สามารถปิดการใช้งาน Admin คนสุดท้ายได้\n\nระบบต้องมี Admin อย่างน้อย 1 คนที่ active อยู่เสมอ'
        });
      }
    }

    // Toggle status
    const oldStatus = user.isActive;
    user.isActive = !user.isActive;
    await user.save();

    // บันทึก activity log
    await ActivityLog.create({
      userId: req.user._id,
      action: 'user_update',
      details: { 
        targetUserId: userId,
        targetUsername: user.username,
        oldStatus,
        newStatus: user.isActive,
        action: user.isActive ? 'activated' : 'deactivated'
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    logger.info('User status toggled', { 
      adminId: req.user._id,
      targetUserId: userId,
      newStatus: user.isActive 
    });

    res.json({
      success: true,
      message: user.isActive 
        ? `✅ เปิดใช้งานบัญชี ${user.fullName} สำเร็จ` 
        : `⛔ ปิดใช้งานบัญชี ${user.fullName} สำเร็จ`,
      data: { 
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
    logger.error('Failed to toggle user status', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถเปลี่ยนสถานะผู้ใช้ได้',
      error: error.message
    });
  }
};

// ✅ FIX: Delete user - เพิ่มการป้องกันลบ admin คนสุดท้าย
exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // ค้นหา user ที่จะถูกลบ
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบผู้ใช้นี้ในระบบ'
      });
    }

    // ✅ ป้องกันลบตัวเอง
    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'ไม่สามารถลบบัญชีของตัวเองได้'
      });
    }

    // ✅ ป้องกันลบ admin คนสุดท้าย
    if (user.role === 'admin') {
      const activeAdminCount = await User.countDocuments({ 
        role: 'admin', 
        isActive: true 
      });
      
      if (activeAdminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: '⚠️ ไม่สามารถลบ Admin คนสุดท้ายได้\n\nระบบต้องมี Admin อย่างน้อย 1 คนเสมอ'
        });
      }
    }

    // ลบ user
    await User.findByIdAndDelete(userId);

    // บันทึก activity log
    await ActivityLog.create({
      userId: req.user._id,
      action: 'user_delete',
      details: { 
        deletedUserId: userId,
        deletedUsername: user.username,
        deletedEmail: user.email,
        deletedRole: user.role
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    logger.info('User deleted', { 
      adminId: req.user._id,
      deletedUserId: userId,
      deletedUsername: user.username 
    });

    res.json({
      success: true,
      message: `🗑️ ลบบัญชี ${user.fullName} สำเร็จ`
    });
  } catch (error) {
    logger.error('Failed to delete user', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'ไม่สามารถลบผู้ใช้ได้',
      error: error.message
    });
  }
};
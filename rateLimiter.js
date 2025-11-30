// Rate Limiter Middleware
// ป้องกัน DDoS และ API abuse

const rateLimit = new Map();

exports.rateLimiter = (maxRequests = 100, windowMs = 60000) => {
  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    // ถ้ายังไม่เคยมี -> สร้างใหม่
    if (!rateLimit.has(key)) {
      rateLimit.set(key, { 
        count: 1, 
        resetTime: now + windowMs 
      });
      return next();
    }

    const userLimit = rateLimit.get(key);
    
    // ถ้าเลยเวลา reset -> reset counter
    if (now > userLimit.resetTime) {
      userLimit.count = 1;
      userLimit.resetTime = now + windowMs;
      return next();
    }

    // ถ้าเกิน limit -> reject
    if (userLimit.count >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later',
        retryAfter: Math.ceil((userLimit.resetTime - now) / 1000)
      });
    }

    // เพิ่ม count
    userLimit.count++;
    next();
  };
};

// ✅ FIX: ผ่อนปรน Auth Limiter
// เปลี่ยนจาก: 5 requests ต่อ 15 นาที
// เป็น: 20 requests ต่อ 5 นาที (สำหรับ development)
exports.authLimiter = (req, res, next) => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  if (isDevelopment) {
    // Development: ผ่อนปรนมาก - 50 requests ต่อ 5 นาที
    return exports.rateLimiter(50, 5 * 60 * 1000)(req, res, next);
  } else {
    // Production: เข้มงวดกว่าเดิมหน่อย - 20 requests ต่อ 15 นาที
    return exports.rateLimiter(20, 15 * 60 * 1000)(req, res, next);
  }
};

// 🆕 เพิ่ม: Method สำหรับ clear rate limit (ใช้เมื่อต้องการ reset)
exports.clearRateLimit = (ip) => {
  if (ip) {
    rateLimit.delete(ip);
    console.log(`✅ Cleared rate limit for IP: ${ip}`);
  } else {
    rateLimit.clear();
    console.log('✅ Cleared all rate limits');
  }
};

// 🆕 เพิ่ม: Method สำหรับดูสถานะ rate limit
exports.getRateLimitStatus = (ip) => {
  const limit = rateLimit.get(ip);
  if (!limit) {
    return { count: 0, resetTime: null };
  }
  return {
    count: limit.count,
    resetTime: new Date(limit.resetTime),
    secondsUntilReset: Math.ceil((limit.resetTime - Date.now()) / 1000)
  };
};

// Cleanup old entries ทุก 1 นาที
setInterval(() => {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [key, value] of rateLimit.entries()) {
    if (now > value.resetTime) {
      rateLimit.delete(key);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    console.log(`🧹 Cleaned ${cleaned} expired rate limit entries`);
  }
}, 60000);
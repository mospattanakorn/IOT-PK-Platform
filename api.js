// src/services/api.js

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockStorage = {
  devices: [
    {
      deviceId: 'temp-sensor-01',
      name: 'Temperature Sensor',
      type: 'sensor',
      room: 'Living Room',
      status: 'online',
      lastSeen: new Date().toISOString(),
      sensors: {
        temperature: { value: 28.5, unit: '°C' },
        humidity: { value: 65, unit: '%' }
      },
      storageConfig: {
        mode: 'interval',
        interval: 60000,
        eventThreshold: { changePercent: 10, max: null, min: null }
      },
      alertRules: {}
    }
  ],
  users: [
    {
      _id: '1',
      email: 'admin@test.com',
      username: 'admin',
      fullName: 'Admin User',
      role: 'admin',
      isActive: true,
      createdAt: new Date().toISOString()
    }
  ]
};

// Auth API
export const authAPI = {
  login: async (credentials) => {
    await delay(500);
    if (credentials.email === 'admin@test.com' && credentials.password === 'Admin123!') {
      return {
        data: {
          success: true,
          data: {
            token: 'mock-token-123',
            user: mockStorage.users[0]
          }
        }
      };
    }
    throw new Error('Invalid credentials');
  },

  register: async (userData) => {
    await delay(500);
    const newUser = {
      _id: String(mockStorage.users.length + 1),
      ...userData,
      role: 'user',
      isActive: true,
      createdAt: new Date().toISOString()
    };
    mockStorage.users.push(newUser);
    return {
      data: {
        success: true,
        data: {
          token: 'mock-token-456',
          user: newUser
        }
      }
    };
  },

  logout: async () => {
    await delay(200);
    return { data: { success: true } };
  },

  getCurrentUser: async () => {
    await delay(200);
    return {
      data: {
        success: true,
        data: { user: mockStorage.users[0] }
      }
    };
  }
};

// Device API
export const deviceAPI = {
  getAllDevices: async () => {
    await delay(300);
    return {
      data: {
        success: true,
        data: { devices: mockStorage.devices }
      }
    };
  },

  getDevice: async (deviceId) => {
    await delay(200);
    const device = mockStorage.devices.find(d => d.deviceId === deviceId);
    if (!device) throw new Error('Device not found');
    return {
      data: {
        success: true,
        data: { device }
      }
    };
  },

  createDevice: async (deviceData) => {
    await delay(300);
    const newDevice = {
      ...deviceData,
      status: 'offline',
      lastSeen: new Date().toISOString(),
      sensors: {},
      storageConfig: {
        mode: 'interval',
        interval: 60000,
        eventThreshold: { changePercent: 10, max: null, min: null }
      },
      alertRules: {}
    };
    mockStorage.devices.push(newDevice);
    return {
      data: {
        success: true,
        data: { device: newDevice }
      }
    };
  },

  deleteDevice: async (deviceId) => {
    await delay(200);
    mockStorage.devices = mockStorage.devices.filter(d => d.deviceId !== deviceId);
    return { data: { success: true } };
  },

  updateStorageConfig: async (deviceId, config) => {
    await delay(200);
    const device = mockStorage.devices.find(d => d.deviceId === deviceId);
    if (device) {
      device.storageConfig = config;
    }
    return { data: { success: true } };
  },

  updateAlertRules: async (deviceId, alertRule) => {
    await delay(200);
    const device = mockStorage.devices.find(d => d.deviceId === deviceId);
    if (device) {
      device.alertRules[alertRule.sensorType] = alertRule.rule;
    }
    return { data: { success: true } };
  },

  controlDevice: async (deviceId, command) => {
    await delay(300);
    console.log('Control device:', deviceId, command);
    return { data: { success: true } };
  }
};

// User API
export const userAPI = {
  getAllUsers: async () => {
    await delay(300);
    return {
      data: {
        success: true,
        data: { users: mockStorage.users }
      }
    };
  },

  deleteUser: async (userId) => {
    await delay(200);
    mockStorage.users = mockStorage.users.filter(u => u._id !== userId);
    return { data: { success: true } };
  },

  updateUserRole: async (userId, role) => {
    await delay(200);
    const user = mockStorage.users.find(u => u._id === userId);
    if (user) {
      user.role = role;
    }
    return { data: { success: true } };
  },

  toggleUserStatus: async (userId) => {
    await delay(200);
    const user = mockStorage.users.find(u => u._id === userId);
    if (user) {
      user.isActive = !user.isActive;
    }
    return { data: { success: true } };
  }
};

// ✅ แก้ไข: Export แบบ named export แทน
const api = {
  authAPI,
  deviceAPI,
  userAPI
};

export default api;
import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { 
  Layers, Plus, Trash2, Power, Wifi, Settings, 
  Database, Bell, Save, RefreshCw, Zap, X, AlertTriangle,
  Thermometer, Droplets, Gauge, Activity, CheckCircle, XCircle
} from 'lucide-react';

// ==================== MOCK API ====================
const mockAPI = {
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
    },
    {
      deviceId: 'humidity-sensor-01',
      name: 'Humidity Sensor',
      type: 'sensor',
      room: 'Bedroom',
      status: 'online',
      lastSeen: new Date().toISOString(),
      sensors: {
        humidity: { value: 72, unit: '%' }
      },
      storageConfig: {
        mode: 'event',
        interval: 60000,
        eventThreshold: { changePercent: 5, max: 80, min: 40 }
      },
      alertRules: {}
    }
  ],

  getAllDevices: async () => {
    return { data: { success: true, data: { devices: mockAPI.devices } } };
  },

  createDevice: async (deviceData) => {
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
    mockAPI.devices.push(newDevice);
    return { data: { success: true, data: { device: newDevice } } };
  },

  deleteDevice: async (deviceId) => {
    mockAPI.devices = mockAPI.devices.filter(d => d.deviceId !== deviceId);
    return { data: { success: true } };
  },

  updateStorageConfig: async (deviceId, config) => {
    const device = mockAPI.devices.find(d => d.deviceId === deviceId);
    if (device) {
      device.storageConfig = config;
    }
    return { data: { success: true } };
  },

  updateAlertRules: async (deviceId, alertRule) => {
    const device = mockAPI.devices.find(d => d.deviceId === deviceId);
    if (device) {
      device.alertRules[alertRule.sensorType] = alertRule.rule;
    }
    return { data: { success: true } };
  },

  controlDevice: async (deviceId, command) => {
    console.log('Control device:', deviceId, command);
    return { data: { success: true } };
  }
};

// ==================== Toast Context ====================
const ToastContext = createContext(null);

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type, duration }]);
    if (duration > 0) {
      setTimeout(() => setToasts(prev => prev.filter(toast => toast.id !== id)), duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};

const ToastContainer = ({ toasts, removeToast }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

const Toast = ({ toast, onClose }) => {
  const { message, type } = toast;
  const styles = {
    success: { bg: 'bg-green-50 border-green-200', text: 'text-green-800', icon: <CheckCircle className="w-5 h-5 text-green-600" /> },
    error: { bg: 'bg-red-50 border-red-200', text: 'text-red-800', icon: <XCircle className="w-5 h-5 text-red-600" /> },
    warning: { bg: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-800', icon: <AlertTriangle className="w-5 h-5 text-yellow-600" /> },
    info: { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-800', icon: <Activity className="w-5 h-5 text-blue-600" /> }
  };
  const style = styles[type] || styles.info;

  return (
    <div className={`${style.bg} ${style.text} border rounded-xl p-4 shadow-lg min-w-[300px] max-w-md flex items-start gap-3 animate-slide-in-right`}>
      {style.icon}
      <div className="flex-1">
        <p className="text-sm font-medium">{message}</p>
      </div>
      <button onClick={onClose} className="p-1 hover:bg-black/5 rounded-lg transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// ==================== Device Management ====================
const DeviceManagement = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [showControlModal, setShowControlModal] = useState(false);
  const { showToast } = useToast();

  const [newDevice, setNewDevice] = useState({
    deviceId: '',
    name: '',
    type: 'sensor',
    room: ''
  });

  const [storageConfig, setStorageConfig] = useState({
    mode: 'interval',
    interval: 60000,
    eventThreshold: { changePercent: 10, max: null, min: null }
  });

  const [alertRule, setAlertRule] = useState({
    sensorType: '',
    rule: { enabled: true, condition: 'greater', value: 0, maxValue: null, severity: 'warning', message: '' }
  });

  const [controlCommand, setControlCommand] = useState({ command: '', value: '' });

  const fetchDevices = useCallback(async () => {
    try {
      setLoading(true);
      const response = await mockAPI.getAllDevices();
      if (response.data.success) {
        setDevices(response.data.data.devices || []);
      }
    } catch (error) {
      showToast('ไม่สามารถดึงข้อมูลอุปกรณ์ได้', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  const handleAddDevice = async () => {
    if (!newDevice.deviceId.trim()) {
      showToast('กรุณาระบุ Device ID', 'error');
      return;
    }
    try {
      const response = await mockAPI.createDevice(newDevice);
      if (response.data.success) {
        showToast('เพิ่มอุปกรณ์สำเร็จ', 'success');
        setShowAddModal(false);
        setNewDevice({ deviceId: '', name: '', type: 'sensor', room: '' });
        fetchDevices();
      }
    } catch (error) {
      showToast('เพิ่มอุปกรณ์ไม่สำเร็จ', 'error');
    }
  };

  const handleDeleteDevice = async (deviceId) => {
    if (!window.confirm('คุณต้องการลบอุปกรณ์นี้ใช่หรือไม่?')) return;
    try {
      const response = await mockAPI.deleteDevice(deviceId);
      if (response.data.success) {
        showToast('ลบอุปกรณ์สำเร็จ', 'success');
        fetchDevices();
      }
    } catch (error) {
      showToast('ลบอุปกรณ์ไม่สำเร็จ', 'error');
    }
  };

  const handleUpdateStorageConfig = async () => {
    try {
      const response = await mockAPI.updateStorageConfig(selectedDevice.deviceId, storageConfig);
      if (response.data.success) {
        showToast('อัปเดตการตั้งค่าสำเร็จ', 'success');
        setShowConfigModal(false);
        fetchDevices();
      }
    } catch (error) {
      showToast('อัปเดตไม่สำเร็จ', 'error');
    }
  };

  const handleUpdateAlertRule = async () => {
    if (!alertRule.sensorType.trim()) {
      showToast('กรุณาระบุประเภท Sensor', 'error');
      return;
    }
    try {
      const response = await mockAPI.updateAlertRules(selectedDevice.deviceId, alertRule);
      if (response.data.success) {
        showToast('อัปเดตกฎสำเร็จ', 'success');
        setShowAlertModal(false);
        fetchDevices();
      }
    } catch (error) {
      showToast('อัปเดตไม่สำเร็จ', 'error');
    }
  };

  const handleSendControl = async () => {
    if (!controlCommand.command.trim()) {
      showToast('กรุณาระบุคำสั่ง', 'error');
      return;
    }
    try {
      const response = await mockAPI.controlDevice(selectedDevice.deviceId, controlCommand);
      if (response.data.success) {
        showToast('ส่งคำสั่งสำเร็จ', 'success');
        setShowControlModal(false);
        setControlCommand({ command: '', value: '' });
      }
    } catch (error) {
      showToast('ส่งคำสั่งไม่สำเร็จ', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-green-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  const stats = {
    total: devices.length,
    online: devices.filter(d => d.status === 'online').length,
    offline: devices.filter(d => d.status === 'offline').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl shadow-lg">
            <Layers className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">Device Management</h1>
            <p className="text-gray-600 text-sm sm:text-base">จัดการและตั้งค่าอุปกรณ์ IoT</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={fetchDevices}
            className="px-4 py-3 bg-white text-gray-700 rounded-xl hover:bg-gray-50 transition-all shadow-md border border-gray-200 font-medium flex items-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            รีเฟรช
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 sm:px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg font-medium flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            เพิ่มอุปกรณ์
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <Layers className="w-5 h-5 text-gray-600" />
            <div className="text-sm text-gray-600">อุปกรณ์ทั้งหมด</div>
          </div>
          <div className="text-3xl font-bold text-gray-800">{stats.total}</div>
        </div>

        <div className="bg-green-100 backdrop-blur-lg rounded-2xl border border-green-200 p-6 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <Wifi className="w-5 h-5 text-green-600" />
            <div className="text-sm text-green-700">ออนไลน์</div>
          </div>
          <div className="text-3xl font-bold text-green-600">{stats.online}</div>
        </div>

        <div className="bg-red-100 backdrop-blur-lg rounded-2xl border border-red-200 p-6 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <Power className="w-5 h-5 text-red-600" />
            <div className="text-sm text-red-700">ออฟไลน์</div>
          </div>
          <div className="text-3xl font-bold text-red-600">{stats.offline}</div>
        </div>
      </div>

      {devices.length === 0 ? (
        <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-12 text-center shadow-lg">
          <Layers className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-600 mb-2">ยังไม่มีอุปกรณ์</h3>
          <p className="text-gray-500 mb-6">เริ่มต้นโดยการเพิ่มอุปกรณ์ IoT</p>
          <button 
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            เพิ่มอุปกรณ์แรก
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices.map((device) => (
            <DeviceCard
              key={device.deviceId}
              device={device}
              onDelete={handleDeleteDevice}
              onConfigureStorage={(d) => {
                setSelectedDevice(d);
                setStorageConfig(d.storageConfig);
                setShowConfigModal(true);
              }}
              onConfigureAlert={(d) => {
                setSelectedDevice(d);
                setShowAlertModal(true);
              }}
              onControl={(d) => {
                setSelectedDevice(d);
                setShowControlModal(true);
              }}
            />
          ))}
        </div>
      )}

      {showAddModal && (
        <Modal title="เพิ่มอุปกรณ์ใหม่" onClose={() => setShowAddModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Device ID *</label>
              <input 
                type="text" 
                value={newDevice.deviceId}
                onChange={(e) => setNewDevice({...newDevice, deviceId: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="temp-sensor-01"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ชื่ออุปกรณ์</label>
              <input 
                type="text" 
                value={newDevice.name}
                onChange={(e) => setNewDevice({...newDevice, name: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="Smart Sensor"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ประเภท</label>
              <select 
                value={newDevice.type}
                onChange={(e) => setNewDevice({...newDevice, type: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
              >
                <option value="sensor">Sensor</option>
                <option value="actuator">Actuator</option>
                <option value="gateway">Gateway</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ตำแหน่ง</label>
              <input 
                type="text" 
                value={newDevice.room}
                onChange={(e) => setNewDevice({...newDevice, room: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="Living Room"
              />
            </div>
            
            <div className="flex gap-3 pt-4">
              <button 
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleAddDevice}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all font-medium flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                เพิ่ม
              </button>
            </div>
          </div>
        </Modal>
      )}

      {showConfigModal && selectedDevice && (
        <Modal title={`ตั้งค่า - ${selectedDevice.name || selectedDevice.deviceId}`} onClose={() => setShowConfigModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">โหมด</label>
              <select 
                value={storageConfig.mode}
                onChange={(e) => setStorageConfig({...storageConfig, mode: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
              >
                <option value="interval">Interval</option>
                <option value="event">Event</option>
                <option value="both">Both</option>
              </select>
            </div>

            {(storageConfig.mode === 'interval' || storageConfig.mode === 'both') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Interval (ms)</label>
                <input 
                  type="number" 
                  value={storageConfig.interval}
                  onChange={(e) => setStorageConfig({...storageConfig, interval: parseInt(e.target.value)})}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                  min="1000"
                  step="1000"
                />
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button 
                onClick={() => setShowConfigModal(false)}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleUpdateStorageConfig}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all font-medium flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                บันทึก
              </button>
            </div>
          </div>
        </Modal>
      )}

      {showAlertModal && selectedDevice && (
        <Modal title={`แจ้งเตือน - ${selectedDevice.name || selectedDevice.deviceId}`} onClose={() => setShowAlertModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sensor Type *</label>
              <input 
                type="text" 
                value={alertRule.sensorType}
                onChange={(e) => setAlertRule({...alertRule, sensorType: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="temperature"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">เงื่อนไข</label>
              <select 
                value={alertRule.rule.condition}
                onChange={(e) => setAlertRule({...alertRule, rule: {...alertRule.rule, condition: e.target.value}})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
              >
                <option value="greater">มากกว่า</option>
                <option value="less">น้อยกว่า</option>
                <option value="equal">เท่ากับ</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ค่า</label>
              <input 
                type="number" 
                value={alertRule.rule.value}
                onChange={(e) => setAlertRule({...alertRule, rule: {...alertRule.rule, value: parseFloat(e.target.value)}})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                step="0.1"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                onClick={() => setShowAlertModal(false)}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleUpdateAlertRule}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all font-medium flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                บันทึก
              </button>
            </div>
          </div>
        </Modal>
      )}

      {showControlModal && selectedDevice && (
        <Modal title={`ควบคุม - ${selectedDevice.name || selectedDevice.deviceId}`} onClose={() => setShowControlModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">คำสั่ง</label>
              <input 
                type="text" 
                value={controlCommand.command}
                onChange={(e) => setControlCommand({...controlCommand, command: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="turn_on"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ค่า</label>
              <input 
                type="text" 
                value={controlCommand.value}
                onChange={(e) => setControlCommand({...controlCommand, value: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="true"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                onClick={() => setShowControlModal(false)}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleSendControl}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all font-medium flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" />
                ส่ง
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

const DeviceCard = ({ device, onDelete, onConfigureStorage, onConfigureAlert, onControl }) => {
  const isOnline = device.status === 'online';
  const sensors = device.sensors ? Object.entries(device.sensors) : [];

  return (
    <div className={`bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 shadow-lg hover:shadow-xl transition-all duration-300 ${!isOnline && 'opacity-60'}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl bg-gradient-to-br ${isOnline ? 'from-green-400 to-emerald-500' : 'from-gray-400 to-gray-500'}`}>
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">{device.name || device.deviceId}</h3>
            <p className="text-xs text-gray-500">{device.deviceId}</p>
          </div>
        </div>
        
        <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
          isOnline ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
        }`}>
          {isOnline ? <Wifi className="w-3 h-3" /> : <Power className="w-3 h-3" />}
          {isOnline ? 'Online' : 'Offline'}
        </div>
      </div>

      <div className="space-y-2 mb-4 p-4 bg-gray-50 rounded-xl text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">ประเภท:</span>
          <span className="font-medium text-gray-800">{device.type}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">ตำแหน่ง:</span>
          <span className="font-medium text-gray-800">{device.room || '-'}</span>
        </div>
      </div>

      {sensors.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-semibold text-gray-700 mb-2">Sensors ({sensors.length})</div>
          <div className="grid grid-cols-2 gap-2">
            {sensors.map(([type, data]) => (
              <div key={type} className="bg-white border border-gray-200 rounded-lg p-2 text-xs">
                <div className="text-gray-600 mb-1 capitalize">{type}</div>
                <div className="font-bold text-gray-800">
                  {typeof data.value === 'number' ? data.value.toFixed(1) : data.value} {data.unit}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button 
          onClick={() => onConfigureStorage(device)}
          className="py-2 px-3 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200 transition-colors font-medium flex items-center justify-center gap-2 text-sm"
        >
          <Database className="w-4 h-4" />
          Storage
        </button>
        
        <button 
          onClick={() => onConfigureAlert(device)}
          className="py-2 px-3 bg-yellow-100 text-yellow-600 rounded-xl hover:bg-yellow-200 transition-colors font-medium flex items-center justify-center gap-2 text-sm"
        >
          <Bell className="w-4 h-4" />
          Alert
        </button>
        
        <button 
          onClick={() => onControl(device)}
          className="py-2 px-3 bg-purple-100 text-purple-600 rounded-xl hover:bg-purple-200 transition-colors font-medium flex items-center justify-center gap-2 text-sm"
        >
          <Zap className="w-4 h-4" />
          Control
        </button>
        
        <button 
          onClick={() => onDelete(device.deviceId)}
          className="py-2 px-3 bg-red-100 text-red-600 rounded-xl hover:bg-red-200 transition-colors font-medium flex items-center justify-center gap-2 text-sm"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
    </div>
  );
};

const Modal = ({ title, children, onClose }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{title}</h2>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

export default function App() {
  return (
    <ToastProvider>
      <DeviceManagement />
    </ToastProvider>
  );
}
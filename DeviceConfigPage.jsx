import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { deviceAPI } from '../services/api';
import { 
  Settings, 
  Save, 
  AlertCircle, 
  Clock, 
  Bell,
  TrendingUp,
  TrendingDown,
  ArrowLeft
} from 'lucide-react';

const DeviceConfigPage = () => {
  const { deviceId } = useParams();
  const navigate = useNavigate();
  
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [storageConfig, setStorageConfig] = useState({
    mode: 'interval',
    interval: 60000,
    eventThreshold: {
      max: null,
      min: null,
      changePercent: null
    }
  });
  
  const [alertRules, setAlertRules] = useState({});

  useEffect(() => {
    fetchDevice();
  }, [deviceId]);

  const fetchDevice = async () => {
    try {
      setLoading(true);
      const response = await deviceAPI.getDevice(deviceId);
      const deviceData = response.data.data.device;
      setDevice(deviceData);
      
      if (deviceData.storageConfig) {
        setStorageConfig(deviceData.storageConfig);
      }
      
      if (deviceData.alertRules) {
        const rulesObj = {};
        for (const [key, value] of Object.entries(deviceData.alertRules)) {
          rulesObj[key] = value;
        }
        setAlertRules(rulesObj);
      }
    } catch (error) {
      console.error('Error fetching device:', error);
      alert('ไม่พบอุปกรณ์นี้');
      navigate('/devices');
    } finally {
      setLoading(false);
    }
  };

  const handleStorageConfigSave = async () => {
    try {
      setSaving(true);
      await deviceAPI.updateStorageConfig(deviceId, storageConfig);
      alert('✅ บันทึกการตั้งค่าสำเร็จ');
    } catch (error) {
      alert('❌ เกิดข้อผิดพลาด: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAlertRulesSave = async () => {
    try {
      setSaving(true);
      await deviceAPI.updateAlertRules(deviceId, alertRules);
      alert('✅ บันทึกกฎการแจ้งเตือนสำเร็จ');
    } catch (error) {
      alert('❌ เกิดข้อผิดพลาด: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const getIntervalLabel = (ms) => {
    if (ms < 1000) return `${ms} มิลลิวินาที`;
    if (ms < 60000) return `${ms / 1000} วินาที`;
    if (ms < 3600000) return `${ms / 60000} นาที`;
    return `${ms / 3600000} ชั่วโมง`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">กำลังโหลด...</div>
      </div>
    );
  }

  if (!device) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">ไม่พบอุปกรณ์</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/devices')}
            className="p-2 hover:bg-white/50 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          
          <div className="flex items-center gap-3 flex-1">
            <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl">
              <Settings className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800">ตั้งค่าอุปกรณ์</h1>
              <p className="text-gray-600">{device.name || deviceId}</p>
            </div>
          </div>
        </div>

        {/* Storage Configuration */}
        <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-8 shadow-lg mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Clock className="w-6 h-6 text-green-600" />
            <h2 className="text-2xl font-bold text-gray-800">การเก็บข้อมูล</h2>
          </div>
          
          <div className="space-y-6">
            {/* Storage Mode */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                โหมดการเก็บข้อมูล
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { value: 'interval', label: 'ตาม Interval', desc: 'เก็บตามเวลาที่กำหนด' },
                  { value: 'event', label: 'ตาม Event', desc: 'เก็บเมื่อเกิน threshold' },
                  { value: 'both', label: 'ทั้งสองแบบ', desc: 'เก็บทั้ง interval และ event' }
                ].map((mode) => (
                  <button
                    key={mode.value}
                    onClick={() => setStorageConfig({ ...storageConfig, mode: mode.value })}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      storageConfig.mode === mode.value
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="font-semibold text-gray-800 mb-1">{mode.label}</div>
                    <div className="text-sm text-gray-600">{mode.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Interval Setting */}
            {(storageConfig.mode === 'interval' || storageConfig.mode === 'both') && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  ความถี่การเก็บข้อมูล (Interval)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                  {[
                    { value: 5000, label: '5 วินาที' },
                    { value: 30000, label: '30 วินาที' },
                    { value: 60000, label: '1 นาที' },
                    { value: 300000, label: '5 นาที' },
                    { value: 600000, label: '10 นาที' },
                    { value: 1800000, label: '30 นาที' },
                    { value: 3600000, label: '1 ชั่วโมง' },
                    { value: 'custom', label: 'กำหนดเอง' }
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => {
                        if (preset.value !== 'custom') {
                          setStorageConfig({ ...storageConfig, interval: preset.value });
                        }
                      }}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        storageConfig.interval === preset.value
                          ? 'bg-green-500 text-white'
                          : 'bg-white border border-green-100 text-gray-700 hover:bg-green-50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                
                <input
                  type="number"
                  value={storageConfig.interval}
                  onChange={(e) => setStorageConfig({ 
                    ...storageConfig, 
                    interval: parseInt(e.target.value) || 60000
                  })}
                  className="w-full px-4 py-3 bg-white border border-green-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                  placeholder="มิลลิวินาที (ms)"
                />
                <p className="text-sm text-gray-500 mt-2">
                  ปัจจุบัน: {getIntervalLabel(storageConfig.interval)}
                </p>
              </div>
            )}

            {/* Event Thresholds */}
            {(storageConfig.mode === 'event' || storageConfig.mode === 'both') && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Threshold สำหรับบันทึก Event
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-2">ค่าสูงสุด (Max)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={storageConfig.eventThreshold.max || ''}
                      onChange={(e) => setStorageConfig({
                        ...storageConfig,
                        eventThreshold: {
                          ...storageConfig.eventThreshold,
                          max: e.target.value ? parseFloat(e.target.value) : null
                        }
                      })}
                      className="w-full px-4 py-2 bg-white border border-green-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                      placeholder="เช่น 35"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-2">ค่าต่ำสุด (Min)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={storageConfig.eventThreshold.min || ''}
                      onChange={(e) => setStorageConfig({
                        ...storageConfig,
                        eventThreshold: {
                          ...storageConfig.eventThreshold,
                          min: e.target.value ? parseFloat(e.target.value) : null
                        }
                      })}
                      className="w-full px-4 py-2 bg-white border border-green-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                      placeholder="เช่น 15"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-2">การเปลี่ยนแปลง (%)</label>
                    <input
                      type="number"
                      step="1"
                      value={storageConfig.eventThreshold.changePercent || ''}
                      onChange={(e) => setStorageConfig({
                        ...storageConfig,
                        eventThreshold: {
                          ...storageConfig.eventThreshold,
                          changePercent: e.target.value ? parseFloat(e.target.value) : null
                        }
                      })}
                      className="w-full px-4 py-2 bg-white border border-green-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                      placeholder="เช่น 10"
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  บันทึกทันทีเมื่อค่าเกิน Max/Min หรือเปลี่ยนแปลงเกิน %
                </p>
              </div>
            )}

            <button
              onClick={handleStorageConfigSave}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg font-semibold disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}
            </button>
          </div>
        </div>

        {/* Alert Rules */}
        <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-8 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-6 h-6 text-orange-600" />
            <h2 className="text-2xl font-bold text-gray-800">การแจ้งเตือน (Alerts)</h2>
          </div>
          
          <div className="space-y-6">
            {device.sensors && Object.keys(device.sensors).length > 0 ? (
              Object.keys(device.sensors).map((sensorType) => (
                <div key={sensorType} className="border-2 border-green-100 rounded-2xl p-6 hover:border-green-300 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-800 capitalize flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      {sensorType}
                    </h3>
                    
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={alertRules[sensorType]?.enabled || false}
                        onChange={(e) => setAlertRules({
                          ...alertRules,
                          [sensorType]: {
                            ...alertRules[sensorType],
                            enabled: e.target.checked
                          }
                        })}
                        className="w-5 h-5 text-green-500 rounded focus:ring-green-400"
                      />
                      <span className="text-sm font-medium text-gray-700">เปิดการแจ้งเตือน</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        เงื่อนไข
                      </label>
                      <select
                        value={alertRules[sensorType]?.condition || 'greater'}
                        onChange={(e) => setAlertRules({
                          ...alertRules,
                          [sensorType]: {
                            ...alertRules[sensorType],
                            condition: e.target.value
                          }
                        })}
                        className="w-full px-4 py-2 bg-white border border-green-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                      >
                        <option value="greater">สูงกว่า (&gt;)</option>
                        <option value="less">ต่ำกว่า (&lt;)</option>
                        <option value="equal">เท่ากับ (=)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ค่าที่กำหนด (Setpoint)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={alertRules[sensorType]?.value || ''}
                        onChange={(e) => setAlertRules({
                          ...alertRules,
                          [sensorType]: {
                            ...alertRules[sensorType],
                            value: parseFloat(e.target.value)
                          }
                        })}
                        className="w-full px-4 py-2 bg-white border border-green-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                        placeholder="เช่น 30"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ระดับความสำคัญ
                      </label>
                      <select
                        value={alertRules[sensorType]?.severity || 'warning'}
                        onChange={(e) => setAlertRules({
                          ...alertRules,
                          [sensorType]: {
                            ...alertRules[sensorType],
                            severity: e.target.value
                          }
                        })}
                        className="w-full px-4 py-2 bg-white border border-green-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                      >
                        <option value="info">ข้อมูล (Info)</option>
                        <option value="warning">เตือน (Warning)</option>
                        <option value="critical">วิกฤต (Critical)</option>
                      </select>
                    </div>
                  </div>

                  {alertRules[sensorType]?.enabled && (
                    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-700">
                        แจ้งเตือนเมื่อ: <strong className="capitalize">{sensorType}</strong>{' '}
                        <strong>
                          {alertRules[sensorType]?.condition === 'greater' ? 'สูงกว่า' :
                           alertRules[sensorType]?.condition === 'less' ? 'ต่ำกว่า' : 'เท่ากับ'}
                        </strong>{' '}
                        <strong>{alertRules[sensorType]?.value || 0}</strong>
                      </p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-8">
                ยังไม่มีข้อมูล Sensor สำหรับอุปกรณ์นี้
                <br />
                กรุณารอให้อุปกรณ์ส่งข้อมูลมาก่อน
              </div>
            )}

            {device.sensors && Object.keys(device.sensors).length > 0 && (
              <button
                onClick={handleAlertRulesSave}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl hover:from-orange-600 hover:to-red-700 transition-all shadow-lg font-semibold disabled:opacity-50"
              >
                <Bell className="w-5 h-5" />
                {saving ? 'กำลังบันทึก...' : 'บันทึกกฎการแจ้งเตือน'}
              </button>
            )}
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-700">
              <strong className="block mb-2">คำแนะนำ:</strong>
              <ul className="space-y-1 ml-4 list-disc">
                <li><strong>Interval Mode:</strong> เก็บค่าเฉลี่ยตามช่วงเวลาที่กำหนด ประหยัดพื้นที่</li>
                <li><strong>Event Mode:</strong> เก็บทันทีเมื่อค่าผิดปกติ เหมาะสำหรับตรวจจับ anomaly</li>
                <li><strong>Both Mode:</strong> เก็บทั้งสองแบบ ข้อมูลครบถ้วนที่สุด</li>
                <li><strong>Alert:</strong> จะแจ้งเตือนแบบ Real-time เมื่อค่าเกิน Setpoint</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeviceConfigPage;
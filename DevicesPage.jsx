import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Power, 
  Wifi, 
  WifiOff, 
  Battery, 
  Signal,
  Thermometer,
  Droplets,
  Lightbulb,
  Fan,
  Camera,
  Lock,
  Zap,
  Volume2,
  Search,
  Filter,
  Plus,
  Settings
} from 'lucide-react';

const DevicesPage = () => {
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const devices = [
    {
      id: 'temp-sensor-01',
      deviceId: 'temp-sensor-01',
      name: 'Smart Thermostat',
      type: 'sensor',
      room: 'ห้องนั่งเล่น',
      status: 'online',
      battery: 85,
      signal: 95,
      value: '28.5°C',
      icon: Thermometer,
      color: 'from-red-400 to-orange-500',
      lastUpdate: '2 นาทีที่แล้ว'
    },
    {
      id: 'humidity-sensor-01',
      deviceId: 'humidity-sensor-01',
      name: 'Humidity Sensor',
      type: 'sensor',
      room: 'ห้องนอน',
      status: 'online',
      battery: 92,
      signal: 88,
      value: '65%',
      icon: Droplets,
      color: 'from-blue-400 to-cyan-500',
      lastUpdate: '1 นาทีที่แล้ว'
    },
    {
      id: 'smart-light-01',
      deviceId: 'smart-light-01',
      name: 'Smart Light',
      type: 'switch',
      room: 'ห้องครัว',
      status: 'online',
      battery: null,
      signal: 92,
      value: 'ON',
      icon: Lightbulb,
      color: 'from-yellow-400 to-orange-500',
      lastUpdate: '5 นาทีที่แล้ว'
    },
    {
      id: 'ceiling-fan-01',
      deviceId: 'ceiling-fan-01',
      name: 'Ceiling Fan',
      type: 'switch',
      room: 'ห้องนอนใหญ่',
      status: 'online',
      battery: null,
      signal: 78,
      value: 'OFF',
      icon: Fan,
      color: 'from-cyan-400 to-blue-500',
      lastUpdate: '3 นาทีที่แล้ว'
    },
    {
      id: 'security-camera-01',
      deviceId: 'security-camera-01',
      name: 'Security Camera',
      type: 'camera',
      room: 'ประตูหน้า',
      status: 'online',
      battery: 45,
      signal: 85,
      value: 'Recording',
      icon: Camera,
      color: 'from-purple-400 to-pink-500',
      lastUpdate: 'เมื่อสักครู่'
    },
    {
      id: 'smart-lock-01',
      deviceId: 'smart-lock-01',
      name: 'Smart Lock',
      type: 'lock',
      room: 'ประตูหลัง',
      status: 'online',
      battery: 68,
      signal: 90,
      value: 'Locked',
      icon: Lock,
      color: 'from-green-400 to-emerald-500',
      lastUpdate: '10 นาทีที่แล้ว'
    },
    {
      id: 'power-meter-01',
      deviceId: 'power-meter-01',
      name: 'Power Meter',
      type: 'meter',
      room: 'ตู้ไฟฟ้า',
      status: 'online',
      battery: null,
      signal: 98,
      value: '220V',
      icon: Zap,
      color: 'from-yellow-400 to-orange-500',
      lastUpdate: '1 นาทีที่แล้ว'
    },
    {
      id: 'smart-speaker-01',
      deviceId: 'smart-speaker-01',
      name: 'Smart Speaker',
      type: 'speaker',
      room: 'ห้องนั่งเล่น',
      status: 'offline',
      battery: 15,
      signal: 0,
      value: 'OFF',
      icon: Volume2,
      color: 'from-gray-400 to-gray-500',
      lastUpdate: '2 ชั่วโมงที่แล้ว'
    }
  ];

  const DeviceCard = ({ device }) => {
    const isOnline = device.status === 'online';
    const Icon = device.icon;

    return (
      <div className={`bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 ${!isOnline && 'opacity-60'}`}>
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl bg-gradient-to-br ${device.color}`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">{device.name}</h3>
              <p className="text-sm text-gray-500">{device.room}</p>
            </div>
          </div>
          
          {/* Status Badge */}
          <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
            isOnline ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
          }`}>
            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {isOnline ? 'ออนไลน์' : 'ออฟไลน์'}
          </div>
        </div>

        {/* Value Display */}
        <div className="mb-4 p-4 bg-green-50 rounded-2xl">
          <div className="text-3xl font-bold text-gray-800 text-center">{device.value}</div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {device.battery !== null && (
            <div className="flex items-center gap-2">
              <Battery className={`w-4 h-4 ${device.battery > 50 ? 'text-green-500' : device.battery > 20 ? 'text-yellow-500' : 'text-red-500'}`} />
              <span className="text-sm text-gray-600">{device.battery}%</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Signal className={`w-4 h-4 ${device.signal > 70 ? 'text-green-500' : device.signal > 40 ? 'text-yellow-500' : 'text-red-500'}`} />
            <span className="text-sm text-gray-600">{device.signal}%</span>
          </div>
        </div>

        <div className="text-xs text-gray-500 mb-4">
          อัปเดตล่าสุด: {device.lastUpdate}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {device.type === 'switch' && (
            <button className={`flex-1 py-2 px-4 rounded-xl font-medium transition-all ${
              device.value === 'ON' 
                ? 'bg-green-500 text-white hover:bg-green-600' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}>
              <Power className="w-4 h-4 inline mr-1" />
              {device.value === 'ON' ? 'ปิด' : 'เปิด'}
            </button>
          )}
          
          <button 
            onClick={() => navigate(`/devices/${device.deviceId}/config`)}
            className="p-2 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200 transition-all"
            title="ตั้งค่าอุปกรณ์"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const filteredDevices = devices.filter(device => {
    const matchesFilter = filterType === 'all' || device.type === filterType || device.status === filterType;
    const matchesSearch = device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         device.room.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const deviceStats = {
    total: devices.length,
    online: devices.filter(d => d.status === 'online').length,
    offline: devices.filter(d => d.status === 'offline').length,
    lowBattery: devices.filter(d => d.battery !== null && d.battery < 20).length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📱 Devices</h1>
          <p className="text-gray-600">จัดการอุปกรณ์ IoT ทั้งหมดในบ้าน</p>
        </div>
        
        <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 hover:scale-105 shadow-lg font-medium">
          <Plus className="w-5 h-5" />
          เพิ่มอุปกรณ์
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-md">
          <div className="text-3xl font-bold text-gray-800 mb-2">{deviceStats.total}</div>
          <div className="text-sm text-gray-600">อุปกรณ์ทั้งหมด</div>
        </div>
        <div className="bg-green-100 backdrop-blur-lg rounded-2xl border border-green-200 p-6 shadow-md">
          <div className="text-3xl font-bold text-green-600 mb-2">{deviceStats.online}</div>
          <div className="text-sm text-green-700">ออนไลน์</div>
        </div>
        <div className="bg-red-100 backdrop-blur-lg rounded-2xl border border-red-200 p-6 shadow-md">
          <div className="text-3xl font-bold text-red-600 mb-2">{deviceStats.offline}</div>
          <div className="text-sm text-red-700">ออฟไลน์</div>
        </div>
        <div className="bg-yellow-100 backdrop-blur-lg rounded-2xl border border-yellow-200 p-6 shadow-md">
          <div className="text-3xl font-bold text-yellow-600 mb-2">{deviceStats.lowBattery}</div>
          <div className="text-sm text-yellow-700">แบตเตอรี่ต่ำ</div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 mb-8 shadow-md">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาอุปกรณ์..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'ทั้งหมด' },
              { value: 'sensor', label: 'Sensors' },
              { value: 'switch', label: 'Switches' },
              { value: 'camera', label: 'Cameras' },
              { value: 'online', label: 'ออนไลน์' },
              { value: 'offline', label: 'ออฟไลน์' }
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => setFilterType(filter.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  filterType === filter.value
                    ? 'bg-green-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-green-50 border border-green-100'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Devices Grid */}
      {filteredDevices.length === 0 ? (
        <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-12 text-center shadow-md">
          <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <div className="text-xl text-gray-600 mb-2">ไม่พบอุปกรณ์</div>
          <div className="text-gray-500">ไม่มีอุปกรณ์ที่ตรงกับเงื่อนไขที่เลือก</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDevices.map((device) => (
            <DeviceCard key={device.id} device={device} />
          ))}
        </div>
      )}
    </div>
  );
};

export default DevicesPage;
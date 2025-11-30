import React, { useState } from 'react';
import { 
  Clock, 
  Calendar,
  Download,
  Filter,
  TrendingUp,
  TrendingDown,
  Power,
  Thermometer,
  Droplets,
  Zap,
  Bell,
  Lock,
  Camera,
  Activity
} from 'lucide-react';

const HistoryPage = () => {
  const [filterDate, setFilterDate] = useState('today');
  const [filterType, setFilterType] = useState('all');

  const historyData = [
    {
      id: 1,
      timestamp: '2024-03-20 14:30:15',
      device: 'Smart Thermostat',
      room: 'ห้องนั่งเล่น',
      event: 'อุณหภูมิเปลี่ยนแปลง',
      oldValue: '27.5°C',
      newValue: '28.5°C',
      type: 'sensor',
      icon: Thermometer,
      color: 'from-red-400 to-orange-500',
      trend: 'up'
    },
    {
      id: 2,
      timestamp: '2024-03-20 14:15:42',
      device: 'Smart Light',
      room: 'ห้องครัว',
      event: 'เปิดไฟ',
      oldValue: 'OFF',
      newValue: 'ON',
      type: 'control',
      icon: Power,
      color: 'from-yellow-400 to-orange-500',
      trend: null
    },
    {
      id: 3,
      timestamp: '2024-03-20 14:00:23',
      device: 'Humidity Sensor',
      room: 'ห้องนอน',
      event: 'ความชื้นลดลง',
      oldValue: '68%',
      newValue: '65%',
      type: 'sensor',
      icon: Droplets,
      color: 'from-blue-400 to-cyan-500',
      trend: 'down'
    },
    {
      id: 4,
      timestamp: '2024-03-20 13:45:18',
      device: 'Smart Lock',
      room: 'ประตูหลัก',
      event: 'ปลดล็อค',
      oldValue: 'Locked',
      newValue: 'Unlocked',
      type: 'security',
      icon: Lock,
      color: 'from-green-400 to-emerald-500',
      trend: null
    },
    {
      id: 5,
      timestamp: '2024-03-20 13:30:05',
      device: 'Power Meter',
      room: 'ตู้ไฟฟ้า',
      event: 'แรงดันไฟฟ้าเปลี่ยนแปลง',
      oldValue: '218V',
      newValue: '220V',
      type: 'meter',
      icon: Zap,
      color: 'from-yellow-400 to-orange-500',
      trend: 'up'
    },
    {
      id: 6,
      timestamp: '2024-03-20 13:15:39',
      device: 'Security Camera',
      room: 'ประตูหน้า',
      event: 'ตรวจจับความเคลื่อนไหว',
      oldValue: '',
      newValue: 'Motion Detected',
      type: 'alert',
      icon: Camera,
      color: 'from-purple-400 to-pink-500',
      trend: null
    },
    {
      id: 7,
      timestamp: '2024-03-20 13:00:12',
      device: 'Ceiling Fan',
      room: 'ห้องนอนใหญ่',
      event: 'ปิดพัดลม',
      oldValue: 'ON',
      newValue: 'OFF',
      type: 'control',
      icon: Power,
      color: 'from-cyan-400 to-blue-500',
      trend: null
    },
    {
      id: 8,
      timestamp: '2024-03-20 12:45:57',
      device: 'Smart Thermostat',
      room: 'ห้องนั่งเล่น',
      event: 'อุณหภูมิลดลง',
      oldValue: '28.5°C',
      newValue: '27.2°C',
      type: 'sensor',
      icon: Thermometer,
      color: 'from-red-400 to-orange-500',
      trend: 'down'
    }
  ];

  const HistoryItem = ({ item }) => {
    const Icon = item.icon;
    
    return (
      <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-md hover:shadow-lg transition-all duration-300">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={`p-3 rounded-xl bg-gradient-to-br ${item.color} flex-shrink-0`}>
            <Icon className="w-6 h-6 text-white" />
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-gray-800">{item.device}</h3>
                <p className="text-sm text-gray-500">{item.room}</p>
              </div>
              
              {item.trend && (
                <div className={`flex items-center gap-1 ${item.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {item.trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                </div>
              )}
            </div>

            <div className="mb-3">
              <p className="text-gray-700 font-medium">{item.event}</p>
            </div>

            {/* Value Change */}
            {item.oldValue && (
              <div className="flex items-center gap-2 text-sm mb-3">
                <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg">{item.oldValue}</span>
                <span className="text-gray-400">→</span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg font-semibold">{item.newValue}</span>
              </div>
            )}

            {/* Timestamp */}
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              {item.timestamp}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const filteredHistory = historyData.filter(item => {
    const matchesType = filterType === 'all' || item.type === filterType;
    // In real app, would filter by date too
    return matchesType;
  });

  const stats = {
    total: historyData.length,
    sensors: historyData.filter(h => h.type === 'sensor').length,
    controls: historyData.filter(h => h.type === 'control').length,
    alerts: historyData.filter(h => h.type === 'alert').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6 font-prompt">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl">
              <Clock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800">History</h1>
          </div>
          <p className="text-gray-600">ประวัติการทำงานและเหตุการณ์ทั้งหมด</p>
        </div>

        <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 hover:scale-105 shadow-lg font-medium">
          <Download className="w-5 h-5" />
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-5 h-5 text-green-600" />
            <div className="text-sm text-gray-600">เหตุการณ์ทั้งหมด</div>
          </div>
          <div className="text-3xl font-bold text-gray-800">{stats.total}</div>
        </div>

        <div className="bg-blue-50 backdrop-blur-lg rounded-2xl border border-blue-100 p-6 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <Thermometer className="w-5 h-5 text-blue-600" />
            <div className="text-sm text-blue-700">Sensors</div>
          </div>
          <div className="text-3xl font-bold text-blue-600">{stats.sensors}</div>
        </div>

        <div className="bg-yellow-50 backdrop-blur-lg rounded-2xl border border-yellow-100 p-6 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <Power className="w-5 h-5 text-yellow-600" />
            <div className="text-sm text-yellow-700">Controls</div>
          </div>
          <div className="text-3xl font-bold text-yellow-600">{stats.controls}</div>
        </div>

        <div className="bg-red-50 backdrop-blur-lg rounded-2xl border border-red-100 p-6 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <Bell className="w-5 h-5 text-red-600" />
            <div className="text-sm text-red-700">Alerts</div>
          </div>
          <div className="text-3xl font-bold text-red-600">{stats.alerts}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 mb-8 shadow-md">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Date Filter */}
          <div className="flex gap-2">
            <span className="text-gray-600 font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              ช่วงเวลา:
            </span>
            {['today', '7days', '30days', 'all'].map((period) => (
              <button
                key={period}
                onClick={() => setFilterDate(period)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  filterDate === period
                    ? 'bg-green-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-green-50 border border-green-100'
                }`}
              >
                {period === 'today' ? 'วันนี้' : 
                 period === '7days' ? '7 วัน' : 
                 period === '30days' ? '30 วัน' : 'ทั้งหมด'}
              </button>
            ))}
          </div>

          {/* Type Filter */}
          <div className="flex gap-2 flex-wrap">
            <span className="text-gray-600 font-medium flex items-center gap-2">
              <Filter className="w-4 h-4" />
              ประเภท:
            </span>
            {['all', 'sensor', 'control', 'alert', 'security'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  filterType === type
                    ? 'bg-green-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-green-50 border border-green-100'
                }`}
              >
                {type === 'all' ? 'ทั้งหมด' :
                 type === 'sensor' ? 'Sensors' :
                 type === 'control' ? 'Controls' :
                 type === 'alert' ? 'Alerts' : 'Security'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">📋 Timeline</h2>
        
        {filteredHistory.length === 0 ? (
          <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-12 text-center shadow-md">
            <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <div className="text-xl text-gray-600 mb-2">ไม่พบประวัติ</div>
            <div className="text-gray-500">ไม่มีเหตุการณ์ที่ตรงกับเงื่อนไขที่เลือก</div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHistory.map((item) => (
              <HistoryItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      {/* Load More */}
      {filteredHistory.length > 0 && (
        <div className="mt-8 text-center">
          <button className="px-8 py-3 bg-white/70 backdrop-blur-lg border border-green-100 text-gray-700 rounded-2xl hover:bg-green-50 transition-all duration-300 shadow-md font-medium">
            โหลดเพิ่มเติม
          </button>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
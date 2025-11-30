import React, { useState } from 'react';
import { 
  Map,
  MapPin,
  Thermometer,
  Droplets,
  Lightbulb,
  Camera,
  Lock,
  Fan,
  Zap,
  Home,
  Maximize2,
  Layers
} from 'lucide-react';

const MapPage = () => {
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [floor, setFloor] = useState(1);

  const devices = [
    { id: 1, name: 'Thermostat', room: 'ห้องนั่งเล่น', icon: Thermometer, x: 25, y: 40, status: 'online', value: '28.5°C', color: 'red' },
    { id: 2, name: 'Humidity Sensor', room: 'ห้องนอน', icon: Droplets, x: 70, y: 30, status: 'online', value: '65%', color: 'blue' },
    { id: 3, name: 'Smart Light', room: 'ห้องครัว', icon: Lightbulb, x: 50, y: 75, status: 'online', value: 'ON', color: 'yellow' },
    { id: 4, name: 'Security Camera', room: 'ประตูหน้า', icon: Camera, x: 50, y: 10, status: 'online', value: 'Recording', color: 'purple' },
    { id: 5, name: 'Smart Lock', room: 'ประตูหลัก', icon: Lock, x: 50, y: 5, status: 'online', value: 'Locked', color: 'green' },
    { id: 6, name: 'Ceiling Fan', room: 'ห้องนอนใหญ่', icon: Fan, x: 75, y: 70, status: 'online', value: 'OFF', color: 'cyan' },
    { id: 7, name: 'Power Meter', room: 'ตู้ไฟฟ้า', icon: Zap, x: 15, y: 75, status: 'online', value: '220V', color: 'orange' }
  ];

  const DevicePin = ({ device }) => {
    const Icon = device.icon;
    const isSelected = selectedDevice?.id === device.id;
    
    const colorMap = {
      red: 'from-red-400 to-orange-500',
      blue: 'from-blue-400 to-cyan-500',
      yellow: 'from-yellow-400 to-orange-500',
      purple: 'from-purple-400 to-pink-500',
      green: 'from-green-400 to-emerald-500',
      cyan: 'from-cyan-400 to-blue-500',
      orange: 'from-yellow-400 to-orange-500'
    };

    return (
      <div
        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 hover:scale-125"
        style={{ left: `${device.x}%`, top: `${device.y}%` }}
        onClick={() => setSelectedDevice(device)}
      >
        {/* Pulse Animation */}
        {device.status === 'online' && (
          <div className={`absolute inset-0 bg-gradient-to-br ${colorMap[device.color]} rounded-full animate-ping opacity-30`} />
        )}
        
        {/* Device Icon */}
        <div className={`relative w-12 h-12 rounded-full bg-gradient-to-br ${colorMap[device.color]} flex items-center justify-center shadow-lg ${
          isSelected ? 'ring-4 ring-white scale-125' : ''
        }`}>
          <Icon className="w-6 h-6 text-white" />
        </div>

        {/* Device Label */}
        <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
          <div className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-lg shadow-lg text-xs font-semibold text-gray-800">
            {device.name}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6 font-prompt">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl">
              <Map className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800">Map View</h1>
          </div>
          <p className="text-gray-600">แผนผังบ้านและตำแหน่งอุปกรณ์</p>
        </div>

        {/* Floor Selector */}
        <div className="flex items-center gap-2 bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-1.5 shadow-md">
          <button
            onClick={() => setFloor(1)}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              floor === 1
                ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-green-50'
            }`}
          >
            <Layers className="w-4 h-4" />
            ชั้น 1
          </button>
          <button
            onClick={() => setFloor(2)}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              floor === 2
                ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-green-50'
            }`}
          >
            <Layers className="w-4 h-4" />
            ชั้น 2
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Floor Plan */}
        <div className="lg:col-span-2">
          <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-8 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Home className="w-6 h-6 text-green-600" />
                Floor Plan - ชั้น {floor}
              </h2>
              <button className="p-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-all">
                <Maximize2 className="w-5 h-5" />
              </button>
            </div>

            {/* Floor Plan Container */}
            <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border-2 border-gray-300 overflow-hidden">
              {/* Grid Lines */}
              <svg className="absolute inset-0 w-full h-full opacity-20">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="gray" strokeWidth="0.5"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>

              {/* Rooms */}
              <svg className="absolute inset-0 w-full h-full">
                {/* Living Room */}
                <rect x="10%" y="30%" width="35%" height="40%" 
                  fill="rgba(34, 197, 94, 0.1)" stroke="#22c55e" strokeWidth="2" rx="8" />
                <text x="27.5%" y="52%" textAnchor="middle" fill="#16a34a" fontSize="14" fontWeight="bold">
                  ห้องนั่งเล่น
                </text>

                {/* Bedroom */}
                <rect x="55%" y="20%" width="35%" height="40%" 
                  fill="rgba(59, 130, 246, 0.1)" stroke="#3b82f6" strokeWidth="2" rx="8" />
                <text x="72.5%" y="42%" textAnchor="middle" fill="#2563eb" fontSize="14" fontWeight="bold">
                  ห้องนอน
                </text>

                {/* Kitchen */}
                <rect x="35%" y="70%" width="30%" height="20%" 
                  fill="rgba(251, 191, 36, 0.1)" stroke="#fbbf24" strokeWidth="2" rx="8" />
                <text x="50%" y="82%" textAnchor="middle" fill="#f59e0b" fontSize="14" fontWeight="bold">
                  ห้องครัว
                </text>

                {/* Master Bedroom */}
                <rect x="60%" y="65%" width="30%" height="25%" 
                  fill="rgba(168, 85, 247, 0.1)" stroke="#a855f7" strokeWidth="2" rx="8" />
                <text x="75%" y="79%" textAnchor="middle" fill="#9333ea" fontSize="12" fontWeight="bold">
                  ห้องนอนใหญ่
                </text>

                {/* Entrance */}
                <rect x="45%" y="0%" width="10%" height="10%" 
                  fill="rgba(239, 68, 68, 0.1)" stroke="#ef4444" strokeWidth="2" rx="4" />
              </svg>

              {/* Device Pins */}
              {devices.map(device => (
                <DevicePin key={device.id} device={device} />
              ))}
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap gap-3">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-4 h-4 rounded-full bg-green-500"></div>
                <span className="text-gray-600">Online</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-4 h-4 rounded-full bg-gray-400"></div>
                <span className="text-gray-600">Offline</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-4 h-4 rounded-full bg-red-500 animate-pulse"></div>
                <span className="text-gray-600">Alert</span>
              </div>
            </div>
          </div>
        </div>

        {/* Device Info Panel */}
        <div className="lg:col-span-1">
          {selectedDevice ? (
            <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 shadow-lg">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Device Info</h2>
              
              <div className="space-y-4">
                {/* Device Icon */}
                <div className="flex items-center justify-center">
                  <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${
                    selectedDevice.color === 'red' ? 'from-red-400 to-orange-500' :
                    selectedDevice.color === 'blue' ? 'from-blue-400 to-cyan-500' :
                    selectedDevice.color === 'yellow' ? 'from-yellow-400 to-orange-500' :
                    selectedDevice.color === 'purple' ? 'from-purple-400 to-pink-500' :
                    selectedDevice.color === 'green' ? 'from-green-400 to-emerald-500' :
                    selectedDevice.color === 'cyan' ? 'from-cyan-400 to-blue-500' :
                    'from-yellow-400 to-orange-500'
                  } flex items-center justify-center shadow-xl`}>
                    {React.createElement(selectedDevice.icon, { className: "w-12 h-12 text-white" })}
                  </div>
                </div>

                {/* Device Name */}
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-800">{selectedDevice.name}</h3>
                  <p className="text-gray-500">{selectedDevice.room}</p>
                </div>

                {/* Status */}
                <div className="flex items-center justify-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    selectedDevice.status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                  }`}></div>
                  <span className={`text-sm font-semibold ${
                    selectedDevice.status === 'online' ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {selectedDevice.status === 'online' ? 'Online' : 'Offline'}
                  </span>
                </div>

                {/* Current Value */}
                <div className="p-6 bg-green-50 rounded-2xl text-center">
                  <div className="text-sm text-gray-600 mb-2">ค่าปัจจุบัน</div>
                  <div className="text-4xl font-bold text-gray-800">{selectedDevice.value}</div>
                </div>

                {/* Details */}
                <div className="space-y-3 pt-4 border-t border-green-100">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Device ID:</span>
                    <span className="font-semibold text-gray-800">#{selectedDevice.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-semibold text-gray-800">{selectedDevice.room}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Floor:</span>
                    <span className="font-semibold text-gray-800">ชั้น {floor}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2 pt-4">
                  <button className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 shadow-md font-medium">
                    ดูรายละเอียด
                  </button>
                  <button className="w-full py-3 bg-white border border-green-100 text-gray-700 rounded-xl hover:bg-green-50 transition-all duration-300 font-medium">
                    ตั้งค่า
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-12 shadow-lg text-center">
              <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-600 mb-2">เลือกอุปกรณ์</h3>
              <p className="text-gray-500">คลิกที่ไอคอนบนแผนผังเพื่อดูรายละเอียด</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-4 shadow-md">
          <div className="text-2xl font-bold text-green-600">{devices.filter(d => d.status === 'online').length}</div>
          <div className="text-sm text-gray-600">อุปกรณ์ออนไลน์</div>
        </div>
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-4 shadow-md">
          <div className="text-2xl font-bold text-gray-800">{devices.length}</div>
          <div className="text-sm text-gray-600">อุปกรณ์ทั้งหมด</div>
        </div>
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-4 shadow-md">
          <div className="text-2xl font-bold text-blue-600">4</div>
          <div className="text-sm text-gray-600">ห้องทั้งหมด</div>
        </div>
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-4 shadow-md">
          <div className="text-2xl font-bold text-purple-600">2</div>
          <div className="text-sm text-gray-600">ชั้นทั้งหมด</div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
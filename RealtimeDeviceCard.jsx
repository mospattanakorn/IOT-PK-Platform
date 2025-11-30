import React from 'react';
import { Wifi, WifiOff, Activity } from 'lucide-react';
import { useRealtimeData } from '../hooks/useRealtimeData';

const RealtimeDeviceCard = ({ deviceId, name, icon: Icon, color }) => {
  const { devices, connected } = useRealtimeData(deviceId);
  const deviceData = devices[deviceId];

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'ไม่มีข้อมูล';
    const diff = Date.now() - new Date(timestamp).getTime();
    const seconds = Math.floor(diff / 1000);
    
    if (seconds < 60) return `${seconds} วินาทีที่แล้ว`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} นาทีที่แล้ว`;
    return new Date(timestamp).toLocaleTimeString('th-TH');
  };

  return (
    <div className={`bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 shadow-lg hover:shadow-xl transition-all duration-300`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl bg-gradient-to-br ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">{name}</h3>
            <p className="text-xs text-gray-500">{deviceId}</p>
          </div>
        </div>
        
        {/* Connection Status */}
        <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
          connected ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
        }`}>
          {connected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {connected ? 'Online' : 'Offline'}
        </div>
      </div>

      {/* Sensor Data */}
      <div className="space-y-3">
        {deviceData && Object.entries(deviceData).map(([sensorType, data]) => {
          if (sensorType === 'lastUpdate') return null;
          
          return (
            <div key={sensorType} className="p-3 bg-green-50 rounded-xl">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-600 capitalize">{sensorType}</span>
                <Activity className="w-4 h-4 text-green-600 animate-pulse" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-gray-800">
                  {typeof data.value === 'number' ? data.value.toFixed(1) : data.value}
                </span>
                <span className="text-sm text-gray-500">{data.unit}</span>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {formatTimestamp(data.timestamp)}
              </div>
            </div>
          );
        })}

        {(!deviceData || Object.keys(deviceData).length === 0) && (
          <div className="text-center text-gray-400 py-4">
            รอข้อมูล...
          </div>
        )}
      </div>
    </div>
  );
};

export default RealtimeDeviceCard;
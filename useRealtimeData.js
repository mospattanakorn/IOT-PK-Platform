import { useState, useEffect, useCallback } from 'react';
import socketService from '../services/socketService';

export const useRealtimeData = (deviceId = null) => {
  const [devices, setDevices] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let mounted = true; // 🔴 Fix memory leak
    
    // Connect to socket (reuse existing if available)
    const socket = socketService.connect();

    // Event handlers with mounted check
    const handleConnect = () => {
      if (mounted) {
        console.log('🟢 Real-time connection established');
        setConnected(true);
      }
    };

    const handleDisconnect = () => {
      if (mounted) {
        console.log('🔴 Real-time connection lost');
        setConnected(false);
      }
    };

    const handleSensorUpdate = (data) => {
      if (!mounted) return; // 🔴 Check before updating state
      
      console.log('📊 Sensor update:', data);
      setDevices((prev) => ({
        ...prev,
        [data.deviceId]: {
          ...prev[data.deviceId],
          [data.sensorType]: {
            value: data.value,
            unit: data.unit,
            timestamp: data.timestamp
          },
          lastUpdate: data.timestamp
        }
      }));
    };

    const handleAlertNew = (alert) => {
      if (!mounted) return; // 🔴 Check before updating state
      
      console.log('🚨 New alert:', alert);
      setAlerts((prev) => [alert, ...prev].slice(0, 50));
    };

    // Subscribe to events
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('sensor:update', handleSensorUpdate);
    socket.on('alert:new', handleAlertNew);

    // Set initial connection status
    if (mounted) {
      setConnected(socket.connected);
    }

    // Subscribe to specific device events (if deviceId provided)
    if (deviceId) {
      socket.on(`sensor:${deviceId}`, handleSensorUpdate);
    }

    // Cleanup function
    return () => {
      mounted = false; // 🔴 Set to false on cleanup
      console.log('🧹 Cleaning up useRealtimeData...');
      
      // Remove event listeners (but don't disconnect socket!)
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('sensor:update', handleSensorUpdate);
      socket.off('alert:new', handleAlertNew);
      
      if (deviceId) {
        socket.off(`sensor:${deviceId}`, handleSensorUpdate);
      }

      // ⚠️ ไม่ disconnect socket ที่นี่!
      // เพราะ component อื่นอาจใช้อยู่
      // ให้ socketService จัดการเอง
    };
  }, [deviceId]);

  // Control device function with useCallback
  const controlDevice = useCallback((deviceId, command, value) => {
    console.log('🎮 Control device:', deviceId, command, value);
    socketService.emit('device:control', { deviceId, command, value });
  }, []);

  return { 
    devices, 
    alerts, 
    connected, 
    controlDevice 
  };
};
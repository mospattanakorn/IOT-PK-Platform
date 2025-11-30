import React, { useState, useEffect } from 'react';
import { 
  Thermometer, 
  Droplets, 
  Wind,
  Sun,
  Home,
  Zap,
  TrendingUp,
  TrendingDown,
  Activity,
  Battery,
  WifiOff,
  Wifi,
  AlertCircle,
  Waves,
  Car
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import PowerMeterWidget from '../components/PowerMeterWidget';

const DashboardPage = () => {
  // Real-time data state
  const [connected, setConnected] = useState(false);
  const [sensorData, setSensorData] = useState({
    bedroom1: { temp: 0, humi: 0, lastUpdate: null },
    livingRoom: { temp: 0, humi: 0, aqi: 0, lastUpdate: null },
    outdoor: { temp: 0, lastUpdate: null },
    waterTank: { temp: 0, level: 0, lastUpdate: null },
    power: { current: 0, daily: 0, monthly: 0, lastUpdate: null },
    evCharger: { status: 'idle', power: 0, charged: 0, lastUpdate: null }
  });

  // Historical data for charts
  const [dailyPowerData, setDailyPowerData] = useState([]);
  const [monthlyPowerData, setMonthlyPowerData] = useState([]);
  const [tempHistory, setTempHistory] = useState([]);

  // Simulate WebSocket connection
  useEffect(() => {
    // Simulate connection
    setTimeout(() => setConnected(true), 500);

    // Simulate real-time data updates
    const interval = setInterval(() => {
      const now = new Date();
      
      setSensorData(prev => ({
        bedroom1: {
          temp: 26 + Math.random() * 4,
          humi: 60 + Math.random() * 10,
          lastUpdate: now
        },
        livingRoom: {
          temp: 27 + Math.random() * 3,
          humi: 55 + Math.random() * 10,
          aqi: 30 + Math.random() * 20,
          lastUpdate: now
        },
        outdoor: {
          temp: 32 + Math.random() * 5,
          lastUpdate: now
        },
        waterTank: {
          temp: 28 + Math.random() * 2,
          level: 70 + Math.random() * 20,
          lastUpdate: now
        },
        power: {
          current: 2.5 + Math.random() * 1.5,
          daily: prev.power.daily + 0.1,
          monthly: prev.power.monthly + 0.1,
          lastUpdate: now
        },
        evCharger: {
          status: Math.random() > 0.5 ? 'charging' : 'idle',
          power: Math.random() > 0.5 ? 7.2 + Math.random() * 0.8 : 0,
          charged: prev.evCharger.charged + (Math.random() > 0.5 ? 0.2 : 0),
          lastUpdate: now
        }
      }));

      // Update temp history
      setTempHistory(prev => {
        const newData = [...prev, {
          time: now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
          bedroom: 26 + Math.random() * 4,
          living: 27 + Math.random() * 3,
          outdoor: 32 + Math.random() * 5
        }];
        return newData.slice(-20); // Keep last 20 points
      });
    }, 3000);

    // Generate daily power data
    const daily = Array.from({ length: 24 }, (_, i) => ({
      hour: `${i}:00`,
      usage: Math.random() * 3 + 0.5
    }));
    setDailyPowerData(daily);

    // Generate monthly power data
    const monthly = Array.from({ length: 30 }, (_, i) => ({
      day: `${i + 1}`,
      usage: Math.random() * 40 + 20
    }));
    setMonthlyPowerData(monthly);

    return () => clearInterval(interval);
  }, []);

  // Enhanced Circular Gauge Component with 3D effect and more details
  const CircularGauge = ({ value, max, label, unit, color, icon: Icon, room, trend, status, minValue, maxValue }) => {
    const percentage = (value / max) * 100;
    const circumference = 2 * Math.PI * 70;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    const getColor = () => {
      if (color.includes('red')) return '#ef4444';
      if (color.includes('blue')) return '#3b82f6';
      if (color.includes('cyan')) return '#06b6d4';
      if (color.includes('yellow')) return '#f59e0b';
      if (color.includes('orange')) return '#f97316';
      if (color.includes('green')) return '#10b981';
      if (color.includes('purple')) return '#a855f7';
      if (color.includes('pink')) return '#ec4899';
      if (color.includes('indigo')) return '#6366f1';
      if (color.includes('teal')) return '#14b8a6';
      return '#10b981';
    };

    const getStatusColor = () => {
      if (status === 'excellent') return 'bg-green-100 text-green-700 border-green-300';
      if (status === 'good') return 'bg-blue-100 text-blue-700 border-blue-300';
      if (status === 'moderate') return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      if (status === 'poor') return 'bg-orange-100 text-orange-700 border-orange-300';
      if (status === 'bad') return 'bg-red-100 text-red-700 border-red-300';
      return 'bg-gray-100 text-gray-700 border-gray-300';
    };

    const getStatusText = () => {
      if (status === 'excellent') return '🌟 ยอดเยี่ยม';
      if (status === 'good') return '✓ ดีมาก';
      if (status === 'moderate') return '○ ปานกลาง';
      if (status === 'poor') return '△ พอใช้';
      if (status === 'bad') return '⚠ ต้องปรับปรุง';
      return '● Normal';
    };

    return (
      <div className="bg-gradient-to-br from-white to-gray-50 backdrop-blur-lg rounded-3xl border-2 border-gray-100 p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-100/30 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-100/30 to-transparent rounded-full blur-2xl" />
        
        {/* Header */}
        <div className="relative flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl ${color} shadow-lg transform hover:rotate-12 transition-transform`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">{room}</div>
              <h3 className="text-base font-bold text-gray-800">{label}</h3>
            </div>
          </div>
          {trend && (
            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm ${
              trend > 0 ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-blue-50 text-blue-600 border border-blue-200'
            }`}>
              {trend > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {Math.abs(trend).toFixed(1)}%
            </div>
          )}
        </div>
        
        {/* Gauge */}
        <div className="relative flex items-center justify-center mb-4">
          <svg className="transform -rotate-90 w-44 h-44 drop-shadow-lg">
            {/* Background circle with gradient */}
            <defs>
              <linearGradient id={`gradient-${label}-${room}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={getColor()} stopOpacity="0.2" />
                <stop offset="100%" stopColor={getColor()} stopOpacity="0.1" />
              </linearGradient>
              <filter id={`shadow-${label}-${room}`}>
                <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
              </filter>
            </defs>
            
            {/* Background track */}
            <circle
              cx="88"
              cy="88"
              r="70"
              stroke={`url(#gradient-${label}-${room})`}
              strokeWidth="14"
              fill="none"
            />
            
            {/* Progress circle with 3D effect */}
            <circle
              cx="88"
              cy="88"
              r="70"
              stroke={getColor()}
              strokeWidth="14"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              filter={`url(#shadow-${label}-${room})`}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          
          {/* Center value */}
          <div className="absolute text-center">
            <div className="text-4xl font-black text-gray-800 mb-1" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              {value.toFixed(1)}
            </div>
            <div className="text-sm font-semibold text-gray-500">{unit}</div>
            <div className="text-xs text-gray-400 mt-1">{percentage.toFixed(0)}%</div>
          </div>
        </div>

        {/* Status Badge */}
        {status && (
          <div className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border-2 mb-3 ${getStatusColor()}`}>
            {getStatusText()}
          </div>
        )}

        {/* Min/Max Values */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-blue-50 rounded-lg p-2 border border-blue-100">
            <div className="text-xs text-blue-600 font-medium">Min</div>
            <div className="text-sm font-bold text-blue-700">{minValue?.toFixed(1) || 0}</div>
          </div>
          <div className="bg-red-50 rounded-lg p-2 border border-red-100">
            <div className="text-xs text-red-600 font-medium">Max</div>
            <div className="text-sm font-bold text-red-700">{maxValue?.toFixed(1) || max}</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="absolute h-full rounded-full transition-all duration-1000"
            style={{ 
              width: `${percentage}%`,
              background: `linear-gradient(90deg, ${getColor()}, ${getColor()}dd)`
            }}
          />
        </div>
        
        {/* Last update */}
        <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <Activity className="w-3 h-3" />
            <span>Live</span>
          </div>
          <div>{new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
      </div>
    );
  };

  // Get current time period for electricity rates
  const getCurrentPeriod = () => {
    const hour = new Date().getHours();
    if (hour >= 9 && hour < 22) {
      return { period: 'On Peak', rate: 4.5, color: 'text-orange-600', bgColor: 'bg-orange-50' };
    } else {
      return { period: 'Off Peak', rate: 2.5, color: 'text-green-600', bgColor: 'bg-green-50' };
    }
  };
  const PowerSummaryCard = () => {
    const dailyTotal = dailyPowerData.reduce((sum, d) => sum + d.usage, 0);
    const monthlyTotal = monthlyPowerData.reduce((sum, d) => sum + d.usage, 0);
    const currentPeriod = getCurrentPeriod();
    
    // Calculate costs for different periods
    const onPeakUsage = dailyTotal * 0.7; // Assume 70% during on-peak
    const offPeakUsage = dailyTotal * 0.3; // 30% during off-peak
    const onPeakCost = onPeakUsage * 4.5;
    const offPeakCost = offPeakUsage * 2.5;
    const dailyCost = onPeakCost + offPeakCost;
    const monthlyCost = monthlyTotal * 3.8; // Average rate

    return (
      <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-6 shadow-xl text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Zap className="w-8 h-8" />
            <div>
              <h3 className="text-xl font-bold">สรุปการใช้ไฟฟ้า</h3>
              <p className="text-sm opacity-90">ข้อมูล Real-time</p>
            </div>
          </div>
          
          <div className={`px-4 py-2 rounded-xl font-semibold text-sm ${
            currentPeriod.period === 'On Peak' 
              ? 'bg-orange-600 animate-pulse' 
              : 'bg-green-600'
          }`}>
            {currentPeriod.period === 'On Peak' ? '⚡' : '💡'} {currentPeriod.period}
          </div>
        </div>

        {/* Peak Period Info */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-orange-600/30 backdrop-blur-md rounded-xl p-3 border border-white/20">
            <div className="text-xs opacity-90 mb-1">⚡ On Peak (9:00-22:00)</div>
            <div className="text-xl font-bold">{onPeakUsage.toFixed(1)} kWh</div>
            <div className="text-xs mt-1">฿{onPeakCost.toFixed(2)} (@4.5฿/kWh)</div>
          </div>

          <div className="bg-green-600/30 backdrop-blur-md rounded-xl p-3 border border-white/20">
            <div className="text-xs opacity-90 mb-1">💡 Off Peak (22:00-9:00)</div>
            <div className="text-xl font-bold">{offPeakUsage.toFixed(1)} kWh</div>
            <div className="text-xs mt-1">฿{offPeakCost.toFixed(2)} (@2.5฿/kWh)</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 border border-white/30">
            <div className="text-xs opacity-80 mb-1">วันนี้</div>
            <div className="text-2xl font-bold">{dailyTotal.toFixed(1)}</div>
            <div className="text-xs">kWh</div>
            <div className="text-sm mt-2 font-semibold">≈ ฿{dailyCost.toFixed(2)}</div>
          </div>

          <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 border border-white/30">
            <div className="text-xs opacity-80 mb-1">เดือนนี้</div>
            <div className="text-2xl font-bold">{monthlyTotal.toFixed(0)}</div>
            <div className="text-xs">kWh</div>
            <div className="text-sm mt-2 font-semibold">≈ ฿{monthlyCost.toFixed(2)}</div>
          </div>

          <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 border border-white/30">
            <div className="text-xs opacity-80 mb-1">กำลังใช้ตอนนี้</div>
            <div className="text-2xl font-bold">{sensorData.power.current.toFixed(2)}</div>
            <div className="text-xs">kW</div>
            <div className="text-xs mt-2">Rate: ฿{currentPeriod.rate}/kWh</div>
          </div>

          <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 border border-white/30">
            <div className="text-xs opacity-80 mb-1">ค่าไฟ/ชม. (ตอนนี้)</div>
            <div className="text-2xl font-bold">{(sensorData.power.current * currentPeriod.rate).toFixed(2)}</div>
            <div className="text-xs">฿/ชม.</div>
          </div>
        </div>
      </div>
    );
  };

  // EV Charger Card
  const EVChargerCard = () => {
    const { status, power, charged } = sensorData.evCharger;
    const isCharging = status === 'charging';
    
    return (
      <div className={`bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-lg hover:shadow-xl transition-all duration-300`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${isCharging ? 'bg-gradient-to-br from-green-400 to-emerald-500 animate-pulse' : 'bg-gray-400'}`}>
              <Car className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">EV Charger</h3>
              <p className="text-xs text-gray-500">สถานีชาร์จรถยนต์ไฟฟ้า</p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
            isCharging ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
          }`}>
            {isCharging ? '🔋 กำลังชาร์จ' : '⏸️ ไม่ใช้งาน'}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-3 bg-blue-50 rounded-xl">
            <div className="text-xs text-gray-600 mb-1">กำลังไฟ</div>
            <div className="text-2xl font-bold text-blue-600">{power.toFixed(1)}</div>
            <div className="text-xs text-gray-500">kW</div>
          </div>

          <div className="text-center p-3 bg-green-50 rounded-xl">
            <div className="text-xs text-gray-600 mb-1">ชาร์จแล้ว</div>
            <div className="text-2xl font-bold text-green-600">{charged.toFixed(1)}</div>
            <div className="text-xs text-gray-500">kWh</div>
          </div>

          <div className="text-center p-3 bg-purple-50 rounded-xl">
            <div className="text-xs text-gray-600 mb-1">ค่าไฟ</div>
            <div className="text-2xl font-bold text-purple-600">{(charged * 4.5).toFixed(0)}</div>
            <div className="text-xs text-gray-500">บาท</div>
          </div>
        </div>

        {isCharging && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-600 mb-2">
              <span>ความคืบหน้า</span>
              <span>{Math.min((charged / 60) * 100, 100).toFixed(0)}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all duration-1000"
                style={{ width: `${Math.min((charged / 60) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  // Water Tank Card - Realistic 3D Tank Design
  const WaterTankCard = () => {
    const { temp, level } = sensorData.waterTank;
    const volume = (level / 100) * 2000; // 2000 ลิตร
    const waterHeight = (level / 100) * 220; // Max height 220px
    
    return (
      <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-500">
            <Waves className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">แท้งค์น้ำ</h3>
            <p className="text-xs text-gray-500">Water Storage Tank - 2,000L</p>
          </div>
        </div>

        <div className="flex items-center justify-center mb-4">
          {/* 3D Water Tank SVG */}
          <svg width="180" height="280" viewBox="0 0 180 280" className="drop-shadow-xl">
            <defs>
              {/* Water gradient */}
              <linearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#06b6d4', stopOpacity: 0.9 }} />
                <stop offset="50%" style={{ stopColor: '#0891b2', stopOpacity: 0.95 }} />
                <stop offset="100%" style={{ stopColor: '#0e7490', stopOpacity: 1 }} />
              </linearGradient>
              
              {/* Tank gradient */}
              <linearGradient id="tankGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style={{ stopColor: '#e0f2fe', stopOpacity: 0.3 }} />
                <stop offset="50%" style={{ stopColor: '#bae6fd', stopOpacity: 0.5 }} />
                <stop offset="100%" style={{ stopColor: '#e0f2fe', stopOpacity: 0.3 }} />
              </linearGradient>

              {/* Water shimmer effect */}
              <radialGradient id="shimmer">
                <stop offset="0%" style={{ stopColor: '#ffffff', stopOpacity: 0.4 }} />
                <stop offset="100%" style={{ stopColor: '#06b6d4', stopOpacity: 0 }} />
              </radialGradient>
            </defs>

            {/* Tank Top Ellipse */}
            <ellipse cx="90" cy="30" rx="50" ry="12" 
              fill="#94a3b8" stroke="#475569" strokeWidth="2"/>
            
            {/* Tank Body */}
            <rect x="40" y="30" width="100" height="230" 
              fill="url(#tankGradient)" 
              stroke="#94a3b8" 
              strokeWidth="2.5"
              rx="4"/>
            
            {/* Water Level Markers (inside tank) */}
            {[25, 50, 75].map(percent => (
              <g key={percent}>
                <line 
                  x1="45" 
                  y1={30 + (230 - (percent / 100) * 230)} 
                  x2="55" 
                  y2={30 + (230 - (percent / 100) * 230)}
                  stroke="#cbd5e1" 
                  strokeWidth="1" 
                  strokeDasharray="2,2"
                />
                <text 
                  x="35" 
                  y={35 + (230 - (percent / 100) * 230)} 
                  fontSize="10" 
                  fill="#64748b"
                  textAnchor="end"
                >
                  {percent}%
                </text>
              </g>
            ))}

            {/* Water inside tank */}
            <rect 
              x="40" 
              y={260 - waterHeight} 
              width="100" 
              height={waterHeight}
              fill="url(#waterGradient)"
              className="transition-all duration-1000"
            >
              <animate 
                attributeName="y" 
                values={`${260 - waterHeight};${262 - waterHeight};${260 - waterHeight}`}
                dur="3s" 
                repeatCount="indefinite" 
              />
              <animate 
                attributeName="height" 
                values={`${waterHeight};${waterHeight - 2};${waterHeight}`}
                dur="3s" 
                repeatCount="indefinite" 
              />
            </rect>

            {/* Water shimmer effect */}
            <ellipse 
              cx="90" 
              cy={250 - waterHeight} 
              rx="35" 
              ry="8" 
              fill="url(#shimmer)"
              opacity="0.6"
            >
              <animate 
                attributeName="opacity" 
                values="0.3;0.6;0.3" 
                dur="2s" 
                repeatCount="indefinite" 
              />
            </ellipse>

            {/* Tank Bottom */}
            <ellipse cx="90" cy="260" rx="50" ry="12" 
              fill="#64748b" stroke="#475569" strokeWidth="2"/>

            {/* Tank reflection */}
            <rect x="42" y="32" width="20" height="226" 
              fill="white" 
              opacity="0.15" 
              rx="2"/>
          </svg>
        </div>

        {/* Water Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center p-3 bg-blue-50 rounded-xl">
            <div className="text-2xl font-bold text-blue-600">{level.toFixed(0)}%</div>
            <div className="text-xs text-gray-600">ระดับน้ำ</div>
          </div>

          <div className="text-center p-3 bg-cyan-50 rounded-xl">
            <div className="text-2xl font-bold text-cyan-600">{volume.toFixed(0)}</div>
            <div className="text-xs text-gray-600">ลิตร</div>
          </div>

          <div className="text-center p-3 bg-teal-50 rounded-xl">
            <div className="text-2xl font-bold text-teal-600">{temp.toFixed(1)}°</div>
            <div className="text-xs text-gray-600">อุณหภูมิ</div>
          </div>
        </div>

        {/* Status */}
        <div className={`text-center py-2 px-4 rounded-xl font-semibold ${
          level > 70 ? 'bg-green-100 text-green-700' : 
          level > 30 ? 'bg-yellow-100 text-yellow-700' : 
          'bg-red-100 text-red-700'
        }`}>
          {level > 70 ? '✓ ปริมาณน้ำเพียงพอ' : 
           level > 30 ? '⚠️ ปริมาณน้ำปานกลาง' : 
           '⚠️ ระดับน้ำต่ำ - ควรเติม'}
        </div>
      </div>
    );
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 backdrop-blur-md border border-green-200 rounded-xl p-3 shadow-xl">
          <p className="text-sm font-semibold text-gray-700 mb-2">{payload[0].payload.time || payload[0].payload.hour || payload[0].payload.day}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: <strong>{entry.value.toFixed(2)}</strong> {entry.unit || entry.name.includes('temp') || entry.name.includes('อุณหภูมิ') ? '°C' : 'kWh'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6 font-prompt">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl shadow-lg">
            <Home className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-gray-600">Real-time IoT Monitoring System</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl shadow-md ${
            connected ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
          }`}>
            {connected ? <Wifi className="w-4 h-4 animate-pulse" /> : <WifiOff className="w-4 h-4" />}
            <span className="text-sm font-semibold">{connected ? 'Connected' : 'Disconnected'}</span>
          </div>
          
          <div className="bg-white/70 backdrop-blur-lg rounded-xl px-4 py-2 border border-green-100 shadow-md">
            <div className="text-xs text-gray-500">Last Update</div>
            <div className="text-sm font-semibold text-gray-800">
              {new Date().toLocaleTimeString('th-TH')}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Sensor Gauges Grid with more details */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <CircularGauge
          value={sensorData.bedroom1.temp}
          max={50}
          label="อุณหภูมิ"
          unit="°C"
          color="bg-gradient-to-br from-red-400 to-orange-500"
          icon={Thermometer}
          room="ห้องนอน 1"
          trend={1.2}
          status={sensorData.bedroom1.temp > 28 ? 'moderate' : sensorData.bedroom1.temp > 24 ? 'good' : 'excellent'}
          minValue={24.2}
          maxValue={29.8}
        />

        <CircularGauge
          value={sensorData.bedroom1.humi}
          max={100}
          label="ความชื้น"
          unit="%"
          color="bg-gradient-to-br from-blue-400 to-cyan-500"
          icon={Droplets}
          room="ห้องนอน 1"
          trend={-0.5}
          status={sensorData.bedroom1.humi > 70 ? 'poor' : sensorData.bedroom1.humi > 60 ? 'good' : sensorData.bedroom1.humi > 40 ? 'excellent' : 'moderate'}
          minValue={58.3}
          maxValue={72.1}
        />

        <CircularGauge
          value={sensorData.livingRoom.temp}
          max={50}
          label="อุณหภูมิ"
          unit="°C"
          color="bg-gradient-to-br from-red-400 to-pink-500"
          icon={Thermometer}
          room="ห้องนั่งเล่น"
          trend={0.8}
          status={sensorData.livingRoom.temp > 29 ? 'moderate' : sensorData.livingRoom.temp > 25 ? 'good' : 'excellent'}
          minValue={25.1}
          maxValue={30.4}
        />

        <CircularGauge
          value={sensorData.livingRoom.humi}
          max={100}
          label="ความชื้น"
          unit="%"
          color="bg-gradient-to-br from-blue-400 to-indigo-500"
          icon={Droplets}
          room="ห้องนั่งเล่น"
          trend={-1.2}
          status={sensorData.livingRoom.humi > 65 ? 'poor' : sensorData.livingRoom.humi > 55 ? 'good' : 'excellent'}
          minValue={52.8}
          maxValue={68.5}
        />

        <CircularGauge
          value={sensorData.livingRoom.aqi}
          max={100}
          label="คุณภาพอากาศ (AQI)"
          unit="μg/m³"
          color="bg-gradient-to-br from-green-400 to-teal-500"
          icon={Wind}
          room="ห้องนั่งเล่น"
          trend={-2.1}
          status={sensorData.livingRoom.aqi < 25 ? 'excellent' : sensorData.livingRoom.aqi < 50 ? 'good' : sensorData.livingRoom.aqi < 75 ? 'moderate' : 'poor'}
          minValue={28.5}
          maxValue={52.3}
        />

        <CircularGauge
          value={sensorData.outdoor.temp}
          max={50}
          label="อุณหภูมิภายนอก"
          unit="°C"
          color="bg-gradient-to-br from-yellow-400 to-orange-500"
          icon={Sun}
          room="Outdoor"
          trend={3.5}
          status={sensorData.outdoor.temp > 35 ? 'bad' : sensorData.outdoor.temp > 32 ? 'poor' : sensorData.outdoor.temp > 28 ? 'moderate' : 'good'}
          minValue={30.2}
          maxValue={37.8}
        />

        <CircularGauge
          value={sensorData.power.current}
          max={10}
          label="กำลังใช้ไฟ"
          unit="kW"
          color="bg-gradient-to-br from-yellow-400 to-orange-600"
          icon={Zap}
          room="ตอนนี้"
          trend={5.2}
          status={sensorData.power.current > 5 ? 'poor' : sensorData.power.current > 3 ? 'moderate' : 'good'}
          minValue={1.2}
          maxValue={8.5}
        />

        <CircularGauge
          value={sensorData.power.daily}
          max={50}
          label="พลังงานสะสม"
          unit="kWh"
          color="bg-gradient-to-br from-purple-400 to-pink-500"
          icon={Battery}
          room="วันนี้"
          trend={2.8}
          status={sensorData.power.daily > 30 ? 'poor' : sensorData.power.daily > 20 ? 'moderate' : 'good'}
          minValue={0}
          maxValue={45.2}
        />
      </div>

      {/* Temperature History Chart */}
      <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-lg mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Activity className="w-6 h-6 text-green-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-800">กราฟอุณหภูมิ Real-time</h2>
              <p className="text-sm text-gray-500">อัพเดททุก 3 วินาที</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-red-50 rounded-lg">
              <div className="w-3 h-3 bg-red-500 rounded-full" />
              <span className="text-xs text-gray-700">ห้องนอน</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-lg">
              <div className="w-3 h-3 bg-blue-500 rounded-full" />
              <span className="text-xs text-gray-700">ห้องนั่งเล่น</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-yellow-50 rounded-lg">
              <div className="w-3 h-3 bg-yellow-500 rounded-full" />
              <span className="text-xs text-gray-700">ภายนอก</span>
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={tempHistory}>
            <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
            <XAxis 
              dataKey="time" 
              stroke="#6b7280"
              style={{ fontSize: '11px' }}
            />
            <YAxis 
              stroke="#6b7280"
              style={{ fontSize: '11px' }}
              domain={[20, 40]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="bedroom" 
              stroke="#ef4444" 
              strokeWidth={2}
              dot={false}
              name="ห้องนอน"
            />
            <Line 
              type="monotone" 
              dataKey="living" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={false}
              name="ห้องนั่งเล่น"
            />
            <Line 
              type="monotone" 
              dataKey="outdoor" 
              stroke="#f59e0b" 
              strokeWidth={2}
              dot={false}
              name="ภายนอก"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Power & Water & EV Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <PowerSummaryCard />
        <WaterTankCard />
        <EVChargerCard />
      </div>

      {/* Power Usage Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Daily Power Usage */}
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <Zap className="w-6 h-6 text-yellow-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-800">การใช้ไฟรายชั่วโมง (วันนี้)</h2>
              <p className="text-sm text-gray-500">รวม: {dailyPowerData.reduce((s, d) => s + d.usage, 0).toFixed(1)} kWh</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dailyPowerData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fef3c7" />
              <XAxis 
                dataKey="hour" 
                stroke="#6b7280"
                style={{ fontSize: '10px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '11px' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="usage" 
                fill="url(#colorPower)"
                radius={[8, 8, 0, 0]}
                name="การใช้ไฟ"
              />
              <defs>
                <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Power Usage */}
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-6 h-6 text-green-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-800">การใช้ไฟรายวัน (เดือนนี้)</h2>
              <p className="text-sm text-gray-500">รวม: {monthlyPowerData.reduce((s, d) => s + d.usage, 0).toFixed(0)} kWh</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={monthlyPowerData}>
              <defs>
                <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
              <XAxis 
                dataKey="day" 
                stroke="#6b7280"
                style={{ fontSize: '10px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '11px' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="usage" 
                stroke="#10b981" 
                strokeWidth={2}
                fill="url(#colorMonthly)"
                name="การใช้ไฟ"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl p-6 shadow-xl text-white">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">System Status</h2>
            <p className="text-sm opacity-90">All systems operational</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 text-center">
            <div className="text-3xl font-bold mb-1">8</div>
            <div className="text-sm opacity-90">Active Sensors</div>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 text-center">
            <div className="text-3xl font-bold mb-1">100%</div>
            <div className="text-sm opacity-90">Uptime</div>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 text-center">
            <div className="text-3xl font-bold mb-1">{connected ? '✓' : '✗'}</div>
            <div className="text-sm opacity-90">Connection</div>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 text-center">
            <div className="text-3xl font-bold mb-1">0</div>
            <div className="text-sm opacity-90">Alerts</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
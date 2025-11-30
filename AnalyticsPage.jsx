import React, { useState } from 'react';
import { 
  Zap, 
  Droplets, 
  Thermometer, 
  TrendingUp, 
  Download, 
  Activity 
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

function AnalyticsPage() {
  const [timeFilter, setTimeFilter] = useState('7days');

  // Mock data for charts
  const temperatureData = [
    { time: '00:00', value: 24 },
    { time: '04:00', value: 23 },
    { time: '08:00', value: 26 },
    { time: '12:00', value: 29 },
    { time: '16:00', value: 31 },
    { time: '20:00', value: 28 },
    { time: '24:00', value: 25 },
  ];

  const energyData = [
    { time: '00:00', value: 8.2 },
    { time: '04:00', value: 6.5 },
    { time: '08:00', value: 12.4 },
    { time: '12:00', value: 18.3 },
    { time: '16:00', value: 22.1 },
    { time: '20:00', value: 16.8 },
    { time: '24:00', value: 10.5 },
  ];

  const waterData = [
    { time: '00:00', value: 145 },
    { time: '04:00', value: 120 },
    { time: '08:00', value: 280 },
    { time: '12:00', value: 320 },
    { time: '16:00', value: 290 },
    { time: '20:00', value: 250 },
    { time: '24:00', value: 180 },
  ];

  const KPICard = ({ icon: Icon, title, value, unit, change, color }) => {
    const isPositive = parseFloat(change) > 0;
    const changeColor = isPositive ? 'text-green-500' : 'text-red-500';

    return (
      <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 rounded-2xl ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className={`flex items-center gap-1 text-sm font-semibold ${changeColor}`}>
            <TrendingUp className="w-4 h-4" />
            {change}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-4xl font-bold text-gray-800">{value}</div>
          <div className="text-sm text-gray-500">{unit}</div>
          <div className="text-sm text-gray-600 font-medium">{title}</div>
        </div>
      </div>
    );
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 backdrop-blur-md border border-green-200 rounded-xl p-3 shadow-lg">
          <p className="text-sm font-semibold text-gray-700">{payload[0].payload.time}</p>
          <p className="text-lg font-bold text-green-600">{payload[0].value.toFixed(1)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800">Analytics Dashboard</h1>
          </div>
          <p className="text-gray-600">ภาพรวมข้อมูลการใช้งานระบบบ้านอัจฉริยะ</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Time Filters */}
          <div className="flex items-center gap-2 bg-white rounded-2xl border border-green-100 p-1.5 shadow-md">
            {['24ช', '7วัน', '30วัน'].map((filter, idx) => {
              const value = ['24h', '7days', '30days'][idx];
              return (
                <button
                  key={value}
                  onClick={() => setTimeFilter(value)}
                  className={`px-5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    timeFilter === value
                      ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-md'
                      : 'text-gray-600 hover:bg-green-50'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          {/* Export Button */}
          <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 hover:scale-105 shadow-lg font-medium">
            <Download className="w-5 h-5" />
            Export
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          icon={Zap}
          title="การใช้พลังงานวันนี้"
          value="14.2"
          unit="kWh"
          change="+5.2%"
          color="bg-gradient-to-br from-yellow-400 to-orange-500"
        />
        <KPICard
          icon={Droplets}
          title="การใช้น้ำวันนี้"
          value="245"
          unit="ลิตร"
          change="-2.1%"
          color="bg-gradient-to-br from-blue-400 to-cyan-500"
        />
        <KPICard
          icon={Thermometer}
          title="อุณหภูมิเฉลี่ย"
          value="27.8"
          unit="°C"
          change="+1.5%"
          color="bg-gradient-to-br from-red-400 to-pink-500"
        />
        <KPICard
          icon={TrendingUp}
          title="ค่าใช้จ่ายประจำเดือน"
          value="2,840"
          unit="บาท"
          change="+8.3%"
          color="bg-gradient-to-br from-green-400 to-emerald-500"
        />
      </div>

      {/* Temperature Chart */}
      <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-8 mb-6 shadow-lg">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-6 h-6 text-green-600" />
          <h2 className="text-2xl font-bold text-gray-800">กราฟอุณหภูมิ 24 ชั่วโมง</h2>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={temperatureData}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
            <XAxis 
              dataKey="time" 
              stroke="#6b7280"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#6b7280"
              style={{ fontSize: '12px' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="#10b981" 
              strokeWidth={3}
              fill="url(#colorTemp)"
              dot={{ fill: '#10b981', strokeWidth: 2, r: 5 }}
              activeDot={{ r: 7, fill: '#059669' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Energy and Water Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Energy Chart */}
        <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-8 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <Zap className="w-6 h-6 text-yellow-500" />
            <h2 className="text-xl font-bold text-gray-800">การใช้พลังงาน</h2>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={energyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fef3c7" />
              <XAxis 
                dataKey="time" 
                stroke="#6b7280"
                style={{ fontSize: '11px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '11px' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#f59e0b" 
                strokeWidth={3}
                dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Water Chart */}
        <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-8 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <Droplets className="w-6 h-6 text-blue-500" />
            <h2 className="text-xl font-bold text-gray-800">การใช้น้ำ</h2>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={waterData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
              <XAxis 
                dataKey="time" 
                stroke="#6b7280"
                style={{ fontSize: '11px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '11px' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-8 bg-gradient-to-r from-green-400 to-emerald-500 rounded-3xl p-8 text-white shadow-xl">
        <h3 className="text-2xl font-bold mb-6">📊 สถิติด่วน</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border border-white/30">
            <div className="text-3xl font-bold mb-2">87%</div>
            <div className="text-sm opacity-90">ประสิทธิภาพการใช้พลังงาน</div>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border border-white/30">
            <div className="text-3xl font-bold mb-2">12</div>
            <div className="text-sm opacity-90">อุปกรณ์ที่ใช้งานอยู่</div>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border border-white/30">
            <div className="text-3xl font-bold mb-2">24/7</div>
            <div className="text-sm opacity-90">ระบบทำงานต่อเนื่อง</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;
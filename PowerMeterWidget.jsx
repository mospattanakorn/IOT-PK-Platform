import React, { useState, useEffect } from 'react';
import { Zap, TrendingUp, TrendingDown, DollarSign, Activity, Clock } from 'lucide-react';

const PowerMeterWidget = ({ currentPower = 2.5, voltage = 220, current = 11.4 }) => {
  const [powerFactor, setPowerFactor] = useState(0.95);
  const [animatedPower, setAnimatedPower] = useState(currentPower);

  // Smooth animation for power changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedPower(currentPower);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentPower]);

  // Calculate percentage for circular meter (max 10kW)
  const powerPercentage = (animatedPower / 10) * 100;
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference - (powerPercentage / 100) * circumference;

  // Get color based on power usage
  const getPowerColor = () => {
    if (animatedPower < 3) return { 
      gradient: 'from-green-400 to-emerald-500', 
      text: 'text-green-600', 
      stroke: '#10b981',
      glow: 'rgba(16, 185, 129, 0.3)'
    };
    if (animatedPower < 6) return { 
      gradient: 'from-yellow-400 to-orange-500', 
      text: 'text-orange-600', 
      stroke: '#f97316',
      glow: 'rgba(249, 115, 22, 0.3)'
    };
    return { 
      gradient: 'from-red-400 to-rose-500', 
      text: 'text-red-600', 
      stroke: '#ef4444',
      glow: 'rgba(239, 68, 68, 0.3)'
    };
  };

  const colors = getPowerColor();

  // Current period pricing
  const getCurrentPeriod = () => {
    const hour = new Date().getHours();
    if (hour >= 9 && hour < 22) {
      return { period: 'On-Peak', rate: 4.5, icon: '⚡', color: 'text-orange-600 bg-orange-50 border-orange-200' };
    }
    return { period: 'Off-Peak', rate: 2.5, icon: '🌙', color: 'text-green-600 bg-green-50 border-green-200' };
  };

  const period = getCurrentPeriod();
  const instantCost = (animatedPower * period.rate).toFixed(2);

  return (
    <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-8 shadow-xl hover:shadow-2xl transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl shadow-lg">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Power Meter</h2>
            <p className="text-sm text-gray-500">Real-time Monitoring</p>
          </div>
        </div>
        
        {/* Period Badge */}
        <div className={`px-4 py-2 rounded-xl font-semibold text-sm border-2 ${period.color} ${
          period.period === 'On-Peak' ? 'animate-pulse' : ''
        }`}>
          {period.icon} {period.period}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Large Circular Meter */}
        <div className="flex items-center justify-center">
          <div className="relative">
            {/* Glow Effect - z-index ต่ำสุด */}
            <div 
              className="absolute inset-0 rounded-full blur-2xl animate-pulse -z-10"
              style={{ background: colors.glow }}
            />
            
            {/* SVG Meter - z-index กลาง */}
            <svg className="transform -rotate-90 w-80 h-80 drop-shadow-2xl relative z-0">
              <defs>
                {/* Gradient for the arc */}
                <linearGradient id="powerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="1" />
                  <stop offset="50%" stopColor="#f97316" stopOpacity="1" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="1" />
                </linearGradient>
                
                {/* Glow filter */}
                <filter id="glow">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>

                {/* Shadow */}
                <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="4" stdDeviation="8" floodOpacity="0.3"/>
                </filter>
              </defs>
              
              {/* Background circle */}
              <circle
                cx="160"
                cy="160"
                r="120"
                stroke="#e5e7eb"
                strokeWidth="24"
                fill="none"
                opacity="0.3"
              />
              
              {/* Progress circle */}
              <circle
                cx="160"
                cy="160"
                r="120"
                stroke="url(#powerGradient)"
                strokeWidth="24"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                filter="url(#glow)"
                className="transition-all duration-1000 ease-out"
              />

              {/* Tick marks */}
              {[0, 2, 4, 6, 8, 10].map((val, i) => {
                const angle = (i * 60 - 90) * (Math.PI / 180);
                const x1 = 160 + 105 * Math.cos(angle);
                const y1 = 160 + 105 * Math.sin(angle);
                const x2 = 160 + 115 * Math.cos(angle);
                const y2 = 160 + 115 * Math.sin(angle);
                return (
                  <line
                    key={val}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#9ca3af"
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
            
            {/* Center Display - z-index สูงสุด */}
            <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
              <div className="text-center pointer-events-auto">
                {/* Animated Icon - ยกระดับเพิ่มอีก */}
                <div className="mb-3 flex justify-center">
                  <div className={`p-4 rounded-full bg-gradient-to-br ${colors.gradient} animate-pulse shadow-xl relative z-10`}>
                    <Zap className="w-10 h-10 text-white" fill="white" />
                  </div>
                </div>
                
                {/* Current Power */}
                <div 
                  className="text-7xl font-black text-gray-800 mb-2 transition-all duration-500 relative" 
                  style={{ textShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                >
                  {animatedPower.toFixed(2)}
                </div>
                <div className="text-2xl font-bold text-gray-500 mb-1 relative">kW</div>
                <div className="text-sm text-gray-400 mb-3 relative">Current Draw</div>
                
                {/* Percentage Badge */}
                <div className={`px-4 py-1.5 rounded-full bg-gradient-to-r ${colors.gradient} text-white font-bold text-sm inline-block shadow-lg relative`}>
                  {powerPercentage.toFixed(0)}% Load
                </div>

                {/* Instant Cost */}
                <div className="mt-4 text-xs text-gray-500 relative">
                  ฿{instantCost}/hour
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="space-y-4">
          {/* Voltage */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-5 border-2 border-blue-100 hover:scale-105 transition-transform cursor-pointer">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500 rounded-xl shadow-md">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <div className="text-sm font-semibold text-blue-700">Voltage</div>
              </div>
              <div className="text-xs text-blue-500 font-medium">Phase A</div>
            </div>
            <div className="text-4xl font-black text-blue-600 mb-1">
              {voltage.toFixed(1)}
            </div>
            <div className="text-sm text-blue-500 font-medium">Volts</div>
            
            {/* Mini progress bar */}
            <div className="mt-3 h-2 bg-blue-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${(voltage / 240) * 100}%` }}
              />
            </div>
          </div>

          {/* Current */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-5 border-2 border-purple-100 hover:scale-105 transition-transform cursor-pointer">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500 rounded-xl shadow-md">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <div className="text-sm font-semibold text-purple-700">Current</div>
              </div>
              <div className="text-xs text-purple-500 font-medium">RMS</div>
            </div>
            <div className="text-4xl font-black text-purple-600 mb-1">
              {current.toFixed(1)}
            </div>
            <div className="text-sm text-purple-500 font-medium">Amperes</div>
            
            <div className="mt-3 h-2 bg-purple-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-400 to-purple-600 rounded-full transition-all duration-500"
                style={{ width: `${(current / 20) * 100}%` }}
              />
            </div>
          </div>

          {/* Power Factor & Frequency */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border-2 border-green-100 hover:scale-105 transition-transform cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-green-500 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <div className="text-xs font-semibold text-green-700">PF</div>
              </div>
              <div className="text-3xl font-black text-green-600 mb-1">
                {powerFactor.toFixed(2)}
              </div>
              <div className="text-xs text-green-500 font-medium">
                {powerFactor > 0.9 ? '✓ Excellent' : '⚠ Fair'}
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl p-4 border-2 border-orange-100 hover:scale-105 transition-transform cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-orange-500 rounded-lg">
                  <Clock className="w-4 h-4 text-white" />
                </div>
                <div className="text-xs font-semibold text-orange-700">Freq</div>
              </div>
              <div className="text-3xl font-black text-orange-600 mb-1">
                50.0
              </div>
              <div className="text-xs text-orange-500 font-medium">Hz</div>
            </div>
          </div>

          {/* Real-time Cost */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white opacity-10 rounded-full -mr-12 -mt-12" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <DollarSign className="w-5 h-5" />
                <div className="text-sm font-semibold opacity-90">Instant Cost</div>
              </div>
              <div className="flex items-baseline gap-2">
                <div className="text-4xl font-black">฿{instantCost}</div>
                <div className="text-sm opacity-75">/hour</div>
              </div>
              <div className="mt-2 text-xs opacity-75">
                @ {period.rate} ฿/kWh ({period.period})
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Power Quality Indicators */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-green-600" />
          Power Quality Metrics
        </h3>
        
        <div className="grid grid-cols-3 gap-4">
          {/* Voltage Stability */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-600 font-medium">Stability</span>
              <span className="text-green-600 font-bold">98.5%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-1000"
                style={{ width: '98.5%' }} 
              />
            </div>
          </div>

          {/* THD */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-600 font-medium">THD</span>
              <span className="text-green-600 font-bold">2.1%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-1000"
                style={{ width: '95%' }} 
              />
            </div>
          </div>

          {/* Balance */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-600 font-medium">Balance</span>
              <span className="text-green-600 font-bold">96.8%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-1000"
                style={{ width: '96.8%' }} 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PowerMeterWidget;
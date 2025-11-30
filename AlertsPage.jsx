import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Bell, Clock, Filter, Search, X } from 'lucide-react';

const AlertsPage = () => {
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const alerts = [
    {
      id: 1,
      type: 'critical',
      title: 'แรงดันไฟฟ้าผิดปกติ',
      message: 'แรงดันไฟฟ้าสูงกว่าปกติ (240V) อาจเสียหายต่ออุปกรณ์',
      time: '2 นาทีที่แล้ว',
      device: 'Power Meter #1',
      status: 'active'
    },
    {
      id: 2,
      type: 'warning',
      title: 'ระดับน้ำในถังต่ำ',
      message: 'ระดับน้ำในถังเหลือ 25% แนะนำให้เติมน้ำ',
      time: '15 นาทีที่แล้ว',
      device: 'Water Tank #1',
      status: 'active'
    },
    {
      id: 3,
      type: 'info',
      title: 'อุณหภูมิสูงกว่าปกติ',
      message: 'อุณหภูมิในห้องนั่งเล่น 32°C สูงกว่าค่าที่ตั้งไว้',
      time: '1 ชั่วโมงที่แล้ว',
      device: 'Temperature Sensor #2',
      status: 'resolved'
    },
    {
      id: 4,
      type: 'critical',
      title: 'การรั่วไหลของน้ำ',
      message: 'ตรวจพบการไหลของน้ำผิดปกติในบริเวณห้องน้ำชั้น 2',
      time: '2 ชั่วโมงที่แล้ว',
      device: 'Flow Sensor #3',
      status: 'active'
    },
    {
      id: 5,
      type: 'warning',
      title: 'การใช้พลังงานสูง',
      message: 'การใช้พลังงานในเดือนนี้เกิน 15% จากเดือนที่แล้ว',
      time: '3 ชั่วโมงที่แล้ว',
      device: 'Energy Monitor',
      status: 'acknowledged'
    },
    {
      id: 6,
      type: 'info',
      title: 'การอัปเดตระบบสำเร็จ',
      message: 'อัปเดตเฟิร์มแวร์สำหรับ Smart Switch เสร็จสิ้น',
      time: '1 วันที่แล้ว',
      device: 'Smart Switch #4',
      status: 'resolved'
    }
  ];

  const getAlertIcon = (type) => {
    switch (type) {
      case 'critical':
        return <XCircle className="w-6 h-6 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-6 h-6 text-yellow-500" />;
      case 'info':
        return <CheckCircle className="w-6 h-6 text-blue-500" />;
      default:
        return <Bell className="w-6 h-6 text-gray-400" />;
    }
  };

  const getAlertStyles = (type, status) => {
    const baseStyles = "hover:scale-[1.02] transition-all duration-300 hover:shadow-xl";
    
    if (status === 'resolved') {
      return `${baseStyles} bg-gray-50 border-l-4 border-gray-400 opacity-60`;
    }

    switch (type) {
      case 'critical':
        return `${baseStyles} bg-red-50 border-l-4 border-red-500 hover:bg-red-100`;
      case 'warning':
        return `${baseStyles} bg-yellow-50 border-l-4 border-yellow-500 hover:bg-yellow-100`;
      case 'info':
        return `${baseStyles} bg-blue-50 border-l-4 border-blue-500 hover:bg-blue-100`;
      default:
        return `${baseStyles} bg-gray-50 border-l-4 border-gray-400 hover:bg-gray-100`;
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: { text: 'กำลังดำเนินการ', class: 'bg-red-100 text-red-600 border-red-200' },
      acknowledged: { text: 'รับทราบแล้ว', class: 'bg-yellow-100 text-yellow-600 border-yellow-200' },
      resolved: { text: 'แก้ไขแล้ว', class: 'bg-green-100 text-green-600 border-green-200' }
    };

    const badge = badges[status] || badges.active;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${badge.class}`}>
        {badge.text}
      </span>
    );
  };

  const filteredAlerts = alerts.filter(alert => {
    const matchesFilter = filterType === 'all' || alert.type === filterType || alert.status === filterType;
    const matchesSearch = alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.device.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const alertCounts = {
    total: alerts.length,
    active: alerts.filter(a => a.status === 'active').length,
    critical: alerts.filter(a => a.type === 'critical' && a.status === 'active').length,
    warning: alerts.filter(a => a.type === 'warning' && a.status === 'active').length
  };

  const StatCard = ({ title, value, color, bgColor }) => (
    <div className={`${bgColor} backdrop-blur-lg rounded-3xl border border-green-100 p-6 hover:scale-105 transition-all duration-300 shadow-lg`}>
      <div className={`text-3xl font-bold ${color} mb-2`}>{value}</div>
      <div className="text-gray-700 text-sm font-medium">{title}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6 font-prompt">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl">
              <Bell className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800">Alerts & Notifications</h1>
          </div>
          <p className="text-gray-600">จัดการการแจ้งเตือนและสถานะระบบ</p>
        </div>
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <button className="flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 hover:scale-105 shadow-lg font-medium">
            <Bell className="w-5 h-5 mr-2" />
            Mark All Read
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="แจ้งเตือนทั้งหมด"
          value={alertCounts.total}
          color="text-gray-800"
          bgColor="bg-white/70"
        />
        <StatCard 
          title="กำลังดำเนินการ"
          value={alertCounts.active}
          color="text-orange-600"
          bgColor="bg-orange-50"
        />
        <StatCard 
          title="เร่งด่วน"
          value={alertCounts.critical}
          color="text-red-600"
          bgColor="bg-red-50"
        />
        <StatCard 
          title="คำเตือน"
          value={alertCounts.warning}
          color="text-yellow-600"
          bgColor="bg-yellow-50"
        />
      </div>

      {/* Filters and Search */}
      <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 mb-8 shadow-lg">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาการแจ้งเตือน..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'ทั้งหมด', icon: Bell },
              { value: 'critical', label: 'เร่งด่วน', icon: XCircle },
              { value: 'warning', label: 'คำเตือน', icon: AlertTriangle },
              { value: 'info', label: 'ข้อมูล', icon: CheckCircle },
              { value: 'active', label: 'ใช้งาน', icon: Clock },
              { value: 'resolved', label: 'แก้ไขแล้ว', icon: CheckCircle }
            ].map((filter) => {
              const Icon = filter.icon;
              return (
                <button
                  key={filter.value}
                  onClick={() => setFilterType(filter.value)}
                  className={`flex items-center px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    filterType === filter.value
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-white text-gray-600 hover:bg-green-50 border border-green-100'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-12 text-center shadow-lg">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4 opacity-50" />
            <div className="text-xl text-gray-600 mb-2">ไม่พบการแจ้งเตือน</div>
            <div className="text-gray-500">ไม่มีการแจ้งเตือนที่ตรงกับเงื่อนไขที่เลือก</div>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 ${getAlertStyles(alert.type, alert.status)} shadow-lg`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="p-3 rounded-2xl bg-white shadow-md">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-800">{alert.title}</h3>
                      {getStatusBadge(alert.status)}
                    </div>
                    <p className="text-gray-700 mb-3">{alert.message}</p>
                    <div className="flex items-center text-sm text-gray-600 space-x-4">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {alert.time}
                      </div>
                      <div className="flex items-center">
                        <Bell className="w-4 h-4 mr-1" />
                        {alert.device}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2 ml-4">
                  {alert.status === 'active' && (
                    <>
                      <button className="px-4 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors font-medium">
                        รับทราบ
                      </button>
                      <button className="px-4 py-2 bg-green-50 text-green-600 border border-green-200 rounded-xl hover:bg-green-100 transition-colors font-medium">
                        แก้ไขแล้ว
                      </button>
                    </>
                  )}
                  <button className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl hover:bg-red-100 transition-colors font-medium">
                    ลบ
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 shadow-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
          <Filter className="w-5 h-5 mr-2 text-green-600" />
          ⚡ Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center justify-center p-4 bg-blue-50 rounded-2xl border border-blue-200 text-blue-600 hover:bg-blue-100 transition-all duration-300 hover:scale-105 font-medium">
            <CheckCircle className="w-5 h-5 mr-2" />
            รับทราบทั้งหมด
          </button>
          <button className="flex items-center justify-center p-4 bg-green-50 rounded-2xl border border-green-200 text-green-600 hover:bg-green-100 transition-all duration-300 hover:scale-105 font-medium">
            <XCircle className="w-5 h-5 mr-2" />
            แก้ไขเสร็จทั้งหมด
          </button>
          <button className="flex items-center justify-center p-4 bg-purple-50 rounded-2xl border border-purple-200 text-purple-600 hover:bg-purple-100 transition-all duration-300 hover:scale-105 font-medium">
            <Bell className="w-5 h-5 mr-2" />
            ตั้งค่าการแจ้งเตือน
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;
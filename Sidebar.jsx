import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Smartphone,
  BarChart3,
  Bell,
  History,
  Map,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Users,
  Zap
} from 'lucide-react';

const Sidebar = ({ currentPage, onPageChange, isCollapsed, setIsCollapsed, user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dashboard' },
    { id: 'devices', label: 'Devices', icon: Smartphone, path: '/devices' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
    { id: 'alerts', label: 'Alerts', icon: Bell, path: '/alerts' },
    { id: 'history', label: 'History', icon: History, path: '/history' },
    { id: 'map', label: 'Map', icon: Map, path: '/map' },
  ];

  if (user?.role === 'admin') {
    menuItems.push({ id: 'users', label: 'User Management', icon: Users, path: '/users' });
  }

  menuItems.push({ id: 'settings', label: 'Settings', icon: Settings, path: '/settings' });

  const getActiveId = () => {
    const path = location.pathname;
    if (path === '/' || path === '/dashboard') return 'dashboard';
    if (path.startsWith('/devices')) return 'devices';
    if (path === '/analytics') return 'analytics';
    if (path === '/alerts') return 'alerts';
    if (path === '/history') return 'history';
    if (path === '/map') return 'map';
    if (path === '/users') return 'users';
    if (path === '/settings') return 'settings';
    return currentPage || 'dashboard';
  };

  const activeId = getActiveId();

  const handleNavigation = (item) => {
    navigate(item.path);
    if (onPageChange) {
      onPageChange(item.id);
    }
  };

  return (
    <div 
      className={`${
        isCollapsed ? 'w-20' : 'w-72'
      } bg-slate-900 text-white transition-all duration-300 flex flex-col relative`}
      style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        boxShadow: '4px 0 24px rgba(0, 0, 0, 0.3)'
      }}
    >
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-800/50 via-transparent to-slate-900/50 pointer-events-none" />

      {/* Header with Logo */}
      <div className="relative p-6 flex items-center justify-between border-b border-slate-700/50">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center w-full' : ''}`}>
          {/* Logo Icon */}
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 relative">
            <Zap className="w-6 h-6 text-white" strokeWidth={2.5} />
            <div className="absolute inset-0 bg-white/20 rounded-xl blur-sm" />
          </div>
          
          {!isCollapsed && (
            <div>
              <h1 className="text-xl font-bold text-white">IoT Platform</h1>
              <p className="text-xs text-slate-400">Smart Control</p>
            </div>
          )}
        </div>
      </div>

      {/* User Profile */}
      {user && (
        <div className="relative p-4 border-b border-slate-700/50">
          <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg relative">
              {user.fullName?.charAt(0).toUpperCase() || user.username?.charAt(0).toUpperCase() || 'U'}
              <div className="absolute inset-0 bg-white/20 rounded-full blur-sm" />
            </div>
            {!isCollapsed && (
              <div>
                <div className="font-semibold text-white">{user.fullName || user.username}</div>
                <div className="text-xs text-slate-400 capitalize">{user.role || 'User'}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Menu Items */}
      <nav className="relative flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeId === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => handleNavigation(item)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative group ${
                    active
                      ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                  }`}
                  style={active ? {
                    boxShadow: '0 4px 20px rgba(16, 185, 129, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                  } : {}}
                >
                  {/* Hover glow effect */}
                  {!active && (
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/5 to-emerald-500/0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                  
                  <Icon className={`w-5 h-5 flex-shrink-0 relative z-10 ${active ? 'drop-shadow-sm' : ''}`} />
                  {!isCollapsed && (
                    <span className="font-medium relative z-10">{item.label}</span>
                  )}
                  
                  {/* Active indicator */}
                  {active && (
                    <div className="absolute right-2 w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="relative p-4 border-t border-slate-700/50">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 text-slate-300 group"
        >
          <LogOut className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform" />
          {!isCollapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>

      {/* 🎯 ปุ่มพับ/ขยาย แบบใหม่ - ลอยด้านบนขอบ Sidebar */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute top-6 -right-4 z-50 group"
        title={isCollapsed ? 'ขยาย Sidebar' : 'พับ Sidebar'}
      >
        {/* Background Circle with Glow */}
        <div className="relative">
          {/* Outer glow ring */}
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full blur-md opacity-50 group-hover:opacity-75 transition-opacity scale-110" />
          
          {/* Main button */}
          <div className="relative w-8 h-8 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-180 group-active:scale-95">
            {/* Inner shine effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-full" />
            
            {/* Icon */}
            {isCollapsed ? (
              <ChevronRight 
                size={16} 
                className="relative z-10 text-white drop-shadow-lg transition-transform group-hover:translate-x-0.5" 
                strokeWidth={3}
              />
            ) : (
              <ChevronLeft 
                size={16} 
                className="relative z-10 text-white drop-shadow-lg transition-transform group-hover:-translate-x-0.5" 
                strokeWidth={3}
              />
            )}
            
            {/* Pulse animation on hover */}
            <div className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-20 group-hover:animate-ping" />
          </div>

          {/* Tooltip */}
          <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
            {isCollapsed ? 'ขยาย Sidebar' : 'พับ Sidebar'}
            <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
          </div>
        </div>
      </button>

      {/* Hover indicator line */}
      <div className={`absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-emerald-500/0 via-emerald-500/50 to-emerald-500/0 transition-opacity duration-300 ${
        isCollapsed ? 'opacity-100' : 'opacity-0'
      }`} />
    </div>
  );
};

export default Sidebar;
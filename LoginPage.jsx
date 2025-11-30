import React, { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { User, Lock, AlertCircle } from 'lucide-react';

const LoginPage = ({ onLoginSuccess, onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // ✅ FIXED: ลด token validation ให้เหลือแค่ clear old data
  useEffect(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setEmail('');
    setPassword('');
    setError('');
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login({ email, password });
      
      console.log('✅ Login response:', response.data);
      
      // ✅ FIXED: ตรวจสอบแค่ว่ามี data หรือไม่
      if (!response.data?.success || !response.data?.data) {
        throw new Error('Invalid response format');
      }

      const { token, user } = response.data.data;
      
      // ✅ FIXED: ตรวจสอบแค่ว่ามี token และ user
      if (!token || !user || !user.id) {
        throw new Error('Invalid data received');
      }

      // ✅ Save to localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      console.log('✅ Login successful');
      
      // ✅ Call success callback
      if (onLoginSuccess) {
        onLoginSuccess(user);
      }
      
    } catch (err) {
      console.error('❌ Login error:', err);
      
      // Clear any partial data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Show error message
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          'Login failed. Please try again.';
      setError(errorMessage);
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-6 font-prompt">
      <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 w-full max-w-md border border-green-100">
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl p-4 shadow-lg">
            <User className="w-12 h-12 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">
          PK Platform
        </h1>
        <p className="text-gray-600 text-center mb-8">IoT Smart Home Login</p>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}
        
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2">Email</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="admin@test.com"
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="••••••••"
                required
                disabled={loading}
                autoComplete="current-password"
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>กำลัง Login...</span>
              </div>
            ) : (
              'Login'
            )}
          </button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <p className="text-sm text-blue-800 font-medium mb-2">🧪 Test Account:</p>
          <p className="text-xs text-blue-700">Email: admin@test.com</p>
          <p className="text-xs text-blue-700">Password: Admin123!</p>
        </div>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            ยังไม่มีบัญชี?{' '}
            <button
              onClick={onSwitchToRegister}
              className="text-green-600 font-semibold hover:underline"
              type="button"
            >
              สมัครสมาชิก
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
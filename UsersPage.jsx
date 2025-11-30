import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { 
  Users, 
  Shield, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Trash2,
  AlertCircle,
  Crown,
  User as UserIcon,
  RefreshCw
} from 'lucide-react';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await userAPI.getAllUsers();
      setUsers(response.data.data.users);
    } catch (err) {
      console.error('Fetch users error:', err.response || err);
      
      if (err.response?.status === 403) {
        setError('คุณไม่มีสิทธิ์เข้าถึงหน้านี้ (ต้องเป็น Admin)');
      } else if (err.response?.status === 401) {
        setError('Session หมดอายุ กรุณา login ใหม่');
      } else {
        setError(err.response?.data?.message || 'ไม่สามารถโหลดข้อมูล users ได้');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    const user = users.find(u => u._id === userId);
    
    // ป้องกันเปลี่ยน role admin คนสุดท้าย
    const activeAdmins = users.filter(u => u.role === 'admin' && u.isActive);
    if (user.role === 'admin' && newRole !== 'admin' && activeAdmins.length === 1) {
      alert('⚠️ ไม่สามารถเปลี่ยน role ของ Admin คนสุดท้ายได้');
      return;
    }

    try {
      await userAPI.updateUserRole(userId, newRole);
      setUsers(users.map(u => 
        u._id === userId ? { ...u, role: newRole } : u
      ));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleToggleStatus = async (userId) => {
    const user = users.find(u => u._id === userId);
    
    if (!user) return;

    // ป้องกันปิด admin คนสุดท้าย
    const activeAdmins = users.filter(u => u.role === 'admin' && u.isActive);
    if (user.role === 'admin' && user.isActive && activeAdmins.length === 1) {
      alert('⚠️ ไม่สามารถปิดการใช้งาน Admin คนสุดท้ายได้\n\nต้องมี Admin อย่างน้อย 1 คนที่ active อยู่เสมอ');
      return;
    }

    // ยืนยันก่อน deactivate
    if (user.isActive) {
      const confirmed = window.confirm(
        `แน่ใจหรือว่าต้องการปิดการใช้งาน ${user.fullName || user.username}?\n\n` +
        `⚠️ ผู้ใช้จะไม่สามารถ login ได้จนกว่าจะเปิดใช้งานใหม่`
      );
      if (!confirmed) return;
    } else {
      // ยืนยันก่อน activate
      const confirmed = window.confirm(
        `ต้องการเปิดใช้งาน ${user.fullName || user.username} ใหม่หรือไม่?\n\n` +
        `✓ ผู้ใช้จะสามารถ login เข้าสู่ระบบได้`
      );
      if (!confirmed) return;
    }

    try {
      await userAPI.toggleUserStatus(userId);
      setUsers(users.map(u => 
        u._id === userId ? { ...u, isActive: !u.isActive } : u
      ));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteUser = async (userId) => {
    const user = users.find(u => u._id === userId);
    
    // ป้องกันลบ admin คนสุดท้าย
    const activeAdmins = users.filter(u => u.role === 'admin' && u.isActive);
    if (user.role === 'admin' && activeAdmins.length === 1) {
      alert('⚠️ ไม่สามารถลบ Admin คนสุดท้ายได้');
      return;
    }

    const confirmed = window.confirm(
      `แน่ใจหรือไม่ว่าต้องการลบผู้ใช้ ${user.fullName || user.username}?\n\n` +
      `🗑️ การลบไม่สามารถย้อนกลับได้`
    );
    
    if (!confirmed) return;

    try {
      await userAPI.deleteUser(userId);
      setUsers(users.filter(u => u._id !== userId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const getRoleBadge = (role) => {
    const styles = {
      admin: 'bg-red-100 text-red-700 border-red-200',
      user: 'bg-blue-100 text-blue-700 border-blue-200',
      viewer: 'bg-gray-100 text-gray-700 border-gray-200'
    };

    const icons = {
      admin: Crown,
      user: UserIcon,
      viewer: Eye
    };

    const Icon = icons[role] || UserIcon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${styles[role] || styles.user}`}>
        <Icon className="w-3 h-3" />
        {role?.toUpperCase() || 'USER'}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-green-600 animate-spin mx-auto mb-4" />
          <div className="text-xl text-gray-600">Loading users...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-800">User Management</h1>
            <p className="text-gray-600">จัดการผู้ใช้และสิทธิ์การเข้าถึง</p>
          </div>
        </div>

        <button
          onClick={fetchUsers}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-green-100 rounded-xl hover:bg-green-50 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
          <button
            onClick={fetchUsers}
            className="ml-auto px-4 py-1 bg-red-100 hover:bg-red-200 rounded-lg text-sm"
          >
            ลองอีกครั้ง
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-4 shadow-md">
          <div className="text-2xl font-bold text-gray-800">{users.length}</div>
          <div className="text-sm text-gray-600">ผู้ใช้ทั้งหมด</div>
        </div>
        <div className="bg-red-50 backdrop-blur-lg rounded-2xl border border-red-100 p-4 shadow-md">
          <div className="text-2xl font-bold text-red-600">
            {users.filter(u => u.role === 'admin').length}
          </div>
          <div className="text-sm text-red-700">Admin</div>
        </div>
        <div className="bg-blue-50 backdrop-blur-lg rounded-2xl border border-blue-100 p-4 shadow-md">
          <div className="text-2xl font-bold text-blue-600">
            {users.filter(u => u.role === 'user').length}
          </div>
          <div className="text-sm text-blue-700">User</div>
        </div>
        <div className="bg-green-50 backdrop-blur-lg rounded-2xl border border-green-100 p-4 shadow-md">
          <div className="text-2xl font-bold text-green-600">
            {users.filter(u => u.isActive).length}
          </div>
          <div className="text-sm text-green-700">Active</div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left">User</th>
                <th className="px-6 py-4 text-left">Email</th>
                <th className="px-6 py-4 text-center">Role</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Created</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    ไม่พบผู้ใช้ในระบบ
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="border-b border-green-100 hover:bg-green-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                          <UserIcon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800">
                            {user.fullName || 'No name'}
                          </div>
                          <div className="text-sm text-gray-500">
                            @{user.username}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{user.email}</td>
                    <td className="px-6 py-4 text-center">
                      {currentUser._id === user._id ? (
                        getRoleBadge(user.role)
                      ) : (
                        <select
                          value={user.role || 'user'}
                          onChange={(e) => handleRoleChange(user._id, e.target.value)}
                          className="px-3 py-1 border border-green-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                          <option value="admin">Admin</option>
                          <option value="user">User</option>
                          <option value="viewer">Viewer</option>
                        </select>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleToggleStatus(user._id)}
                        disabled={currentUser._id === user._id}
                        className="disabled:opacity-50 disabled:cursor-not-allowed"
                        title={user.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {user.isActive ? (
                          <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-500 mx-auto" />
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">
                      {new Date(user.createdAt).toLocaleDateString('th-TH')}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleDeleteUser(user._id)}
                        disabled={currentUser._id === user._id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Delete user"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Permissions Info */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Role Permissions
        </h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li><strong>Admin:</strong> เข้าถึงทุกหน้า + จัดการผู้ใช้</li>
          <li><strong>User:</strong> เข้าถึงทุกหน้ายกเว้น User Management</li>
          <li><strong>Viewer:</strong> ดูข้อมูลได้อย่างเดียว ไม่สามารถแก้ไขได้</li>
        </ul>
      </div>
    </div>
  );
};

export default UsersPage;
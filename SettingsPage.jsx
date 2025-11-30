import React, { useState } from 'react';
import { 
  Settings,
  User,
  Bell,
  Shield,
  Wifi,
  Database,
  Save,
  Download,
  Trash2,
  Key,
  Smartphone,
  AlertCircle
} from 'lucide-react';

function SettingsPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [autoBackup, setAutoBackup] = useState(true);

  const ToggleSwitch = ({ enabled, onChange, label, description }) => (
    <div className="flex items-center justify-between py-4 border-b border-green-100 last:border-0">
      <div className="flex-1">
        <div className="font-medium text-gray-800">{label}</div>
        {description && <div className="text-sm text-gray-500 mt-1">{description}</div>}
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative w-14 h-7 rounded-full transition-all duration-300 ${
          enabled ? 'bg-green-500' : 'bg-gray-300'
        }`}
      >
        <div
          className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-all duration-300 ${
            enabled ? 'translate-x-7' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  const SettingSection = ({ title, icon: Icon, children }) => (
    <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500">
          <Icon className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      </div>
      {children}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl">
            <Settings className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800">Settings</h1>
        </div>
        <p className="text-gray-600">จัดการการตั้งค่าระบบและบัญชีผู้ใช้</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <SettingSection title="ข้อมูลผู้ใช้" icon={User}>
          <div className="space-y-4">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                <User className="w-10 h-10 text-white" />
              </div>
              <div>
                <div className="text-xl font-bold text-gray-800">Scarlett</div>
                <div className="text-sm text-gray-500">Admin</div>
                <div className="text-sm text-gray-500">scarlett@example.com</div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ชื่อผู้ใช้</label>
              <input
                type="text"
                defaultValue="Scarlett"
                className="w-full px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">อีเมล</label>
              <input
                type="email"
                defaultValue="scarlett@example.com"
                className="w-full px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>

            <button className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 shadow-md font-medium">
              <Save className="w-5 h-5" />
              บันทึกการเปลี่ยนแปลง
            </button>
          </div>
        </SettingSection>

        {/* Notifications */}
        <SettingSection title="การแจ้งเตือน" icon={Bell}>
          <div className="space-y-2">
            <ToggleSwitch
              enabled={notifications}
              onChange={setNotifications}
              label="เปิดการแจ้งเตือน"
              description="รับการแจ้งเตือนจากระบบ"
            />
            <ToggleSwitch
              enabled={emailAlerts}
              onChange={setEmailAlerts}
              label="แจ้งเตือนทางอีเมล"
              description="รับการแจ้งเตือนผ่านอีเมล"
            />
            <div className="pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">ประเภทการแจ้งเตือน</label>
              <div className="space-y-2">
                {['เตือนอุปกรณ์ออฟไลน์', 'เตือนค่าผิดปกติ', 'เตือนแบตเตอรี่ต่ำ', 'เตือนความปลอดภัย'].map((type) => (
                  <label key={type} className="flex items-center gap-2 text-gray-700 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-green-500 rounded focus:ring-green-400" />
                    <span className="text-sm">{type}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </SettingSection>

        {/* Security */}
        <SettingSection title="ความปลอดภัย" icon={Shield}>
          <div className="space-y-4">
            <button className="w-full flex items-center justify-between px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 hover:bg-green-50 transition-all">
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-green-600" />
                <span>เปลี่ยนรหัสผ่าน</span>
              </div>
            </button>

            <button className="w-full flex items-center justify-between px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 hover:bg-green-50 transition-all">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-green-600" />
                <span>Two-Factor Authentication</span>
              </div>
              <div className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-semibold">
                เปิดใช้งาน
              </div>
            </button>

            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-yellow-800">เซสชันที่ใช้งานอยู่</div>
                  <div className="text-sm text-yellow-700 mt-1">มี 3 อุปกรณ์เข้าสู่ระบบ</div>
                  <button className="text-sm text-yellow-600 hover:underline mt-2">
                    จัดการเซสชัน
                  </button>
                </div>
              </div>
            </div>
          </div>
        </SettingSection>

        {/* System Settings */}
        <SettingSection title="ระบบ" icon={Settings}>
          <div className="space-y-2">
            <ToggleSwitch
              enabled={darkMode}
              onChange={setDarkMode}
              label="โหมดมืด"
              description="เปลี่ยนธีมเป็นโหมดมืด"
            />
            <ToggleSwitch
              enabled={autoBackup}
              onChange={setAutoBackup}
              label="สำรองข้อมูลอัตโนมัติ"
              description="สำรองข้อมูลทุกวันเวลา 02:00 น."
            />

            <div className="pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">ภาษา</label>
              <select className="w-full px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-400">
                <option>ไทย (Thai)</option>
                <option>English</option>
                <option>中文 (Chinese)</option>
              </select>
            </div>

            <div className="pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">เขตเวลา</label>
              <select className="w-full px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-400">
                <option>Asia/Bangkok (GMT+7)</option>
                <option>Asia/Tokyo (GMT+9)</option>
                <option>America/New_York (GMT-5)</option>
              </select>
            </div>
          </div>
        </SettingSection>

        {/* Data Management */}
        <SettingSection title="จัดการข้อมูล" icon={Database}>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 hover:bg-green-50 transition-all">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-green-600" />
                <div className="text-left">
                  <div className="font-medium">Export ข้อมูล</div>
                  <div className="text-xs text-gray-500">ดาวน์โหลดข้อมูลทั้งหมด</div>
                </div>
              </div>
            </button>

            <button className="w-full flex items-center justify-between px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 hover:bg-green-50 transition-all">
              <div className="flex items-center gap-3">
                <Database className="w-5 h-5 text-green-600" />
                <div className="text-left">
                  <div className="font-medium">สำรองข้อมูล</div>
                  <div className="text-xs text-gray-500">สร้างไฟล์สำรอง</div>
                </div>
              </div>
            </button>

            <button className="w-full flex items-center justify-between px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-red-600 hover:bg-red-100 transition-all">
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-medium">ลบข้อมูลทั้งหมด</div>
                  <div className="text-xs text-red-500">ลบข้อมูลถาวร (ไม่สามารถกู้คืน)</div>
                </div>
              </div>
            </button>

            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-medium text-blue-800">การใช้พื้นที่</div>
                  <div className="text-sm text-blue-700 mt-1">ใช้ไป 2.4 GB จาก 10 GB</div>
                  <div className="w-full h-2 bg-blue-200 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: '24%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SettingSection>

        {/* Network Settings */}
        <SettingSection title="เครือข่าย" icon={Wifi}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">MQTT Broker</label>
              <input
                type="text"
                defaultValue="mqtt.example.com:1883"
                className="w-full px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">API Endpoint</label>
              <input
                type="text"
                defaultValue="https://api.example.com/v1"
                className="w-full px-4 py-3 bg-white border border-green-100 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-xl">
              <div className="flex items-center gap-3">
                <Wifi className="w-5 h-5 text-green-600" />
                <div>
                  <div className="font-medium text-green-800">สถานะการเชื่อมต่อ</div>
                  <div className="text-sm text-green-600">เชื่อมต่อแล้ว</div>
                </div>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            </div>
          </div>
        </SettingSection>
      </div>

      {/* Danger Zone */}
      <div className="mt-6 bg-red-50 border-2 border-red-200 rounded-3xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <h2 className="text-xl font-bold text-red-800">Danger Zone</h2>
        </div>
        <p className="text-sm text-red-700 mb-4">
          การกระทำเหล่านี้ไม่สามารถย้อนกลับได้ โปรดดำเนินการด้วยความระมัดระวัง
        </p>
        <div className="flex gap-3">
          <button className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all duration-300 shadow-md font-medium">
            รีเซ็ตการตั้งค่า
          </button>
          <button className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all duration-300 shadow-md font-medium">
            ลบบัญชี
          </button>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
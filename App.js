// src/App.js
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './hooks/useToast';
import ToastContainer from './components/ToastContainer';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
import DashboardPage from './pages/DashboardPage';
import DeviceManagement from './pages/DeviceManagement';
import DeviceConfigPage from './pages/DeviceConfigPage';
import DevicesPage from './pages/DevicesPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AlertsPage from './pages/AlertsPage';
import HistoryPage from './pages/HistoryPage';
import MapPage from './pages/MapPage';
import SettingsPage from './pages/SettingsPage';
import UsersPage from './pages/UsersPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Set to true for demo

  return (
    <ErrorBoundary>
      <ToastProvider>
        <Router>
          <AppRoutes 
            isAuthenticated={isAuthenticated}
            setIsAuthenticated={setIsAuthenticated}
          />
          <ToastContainer />
        </Router>
      </ToastProvider>
    </ErrorBoundary>
  );
}

function AppRoutes({ isAuthenticated, setIsAuthenticated }) {
  // If not authenticated, show Login/Register
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={
          <LoginPage 
            onLoginSuccess={() => setIsAuthenticated(true)}
            onSwitchToRegister={() => {}}
          />
        } />
        <Route path="/register" element={
          <RegisterPage 
            onRegisterSuccess={() => setIsAuthenticated(true)}
            onSwitchToLogin={() => {}}
          />
        } />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // If authenticated, show main app with Layout
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/devices" element={<DevicesPage />} />
        <Route path="/devices/:deviceId/config" element={<DeviceConfigPage />} />
        <Route path="/device-management" element={<DeviceManagement />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
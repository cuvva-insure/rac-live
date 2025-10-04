import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import LoginPolicies from './pages/LoginPolicies';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import CreatePolicy from './pages/CreatePolicy';
import Dashboard from './pages/Dashboard';
import QuotePage from './pages/QuotePage';
import Policies from './pages/Policies';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/login/policies/:username" element={<LoginPolicies />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard/:username" element={<AdminDashboard />} />
      <Route path="/admin/create-policy/:username" element={<CreatePolicy />} />
      <Route path="/admin/policies/:username" element={<Policies />} />
      <Route path="/dashboard/:username" element={<Dashboard />} />
      <Route path="/policies/:username" element={<Policies />} />
      <Route path="/quote" element={<QuotePage />} />
      <Route path="/" element={<Navigate to="/login\" replace />} />
    </Routes>
  );
}

export default App;
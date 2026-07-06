import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar   from './components/Navbar';
import Footer   from './components/Footer';

import Home              from './pages/Home';
import Login             from './pages/Login';
import Register          from './pages/Register';
import Dashboard         from './pages/Dashboard';
import DonorSearch       from './pages/DonorSearch';
import EmergencyRequest  from './pages/EmergencyRequest';
import HospitalDashboard from './pages/HospitalDashboard';
import DonationHistory   from './pages/DonationHistory';
import Awareness         from './pages/Awareness';
import Profile           from './pages/Profile';

/* ── Protected route ─────────────────────────────────────── */
function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;
  if (!user)   return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role))
    return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/"          element={<Home />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/register"  element={<Register />} />
        <Route path="/awareness" element={<Awareness />} />

        {/* Auth required */}
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/donors"    element={<PrivateRoute><DonorSearch /></PrivateRoute>} />
        <Route path="/request"   element={<PrivateRoute><EmergencyRequest /></PrivateRoute>} />
        <Route path="/profile"   element={<PrivateRoute><Profile /></PrivateRoute>} />

        {/* Role-specific */}
        <Route path="/history" element={
          <PrivateRoute roles={['donor']}><DonationHistory /></PrivateRoute>
        } />
        <Route path="/hospital" element={
          <PrivateRoute roles={['hospital']}><HospitalDashboard /></PrivateRoute>
        } />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

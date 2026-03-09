
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import QuestionBank from './pages/QuestionBank';
import UserManager from './pages/UserManager';
import ExamConfig from './pages/ExamConfig';
import MarketingFinance from './pages/MarketingFinance';
import SystemAdmin from './pages/SystemAdmin';
import ProfileSettings from './pages/ProfileSettings';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import { AuthProvider, useAuth } from './contexts/AuthContext';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Private Protected Routes */}
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/questions" element={<ProtectedRoute><QuestionBank /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute><UserManager /></ProtectedRoute>} />
          <Route path="/exam-config" element={<ProtectedRoute><ExamConfig /></ProtectedRoute>} />
          <Route path="/marketing" element={<ProtectedRoute><MarketingFinance /></ProtectedRoute>} />
          <Route path="/system" element={<ProtectedRoute><SystemAdmin /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;

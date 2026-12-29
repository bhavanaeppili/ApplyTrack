import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import DemoBanner from './components/common/DemoBanner';
import ToastContainer from './components/common/ToastContainer';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AdminLayout from './components/layout/AdminLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ClinicsPage from './pages/ClinicsPage';
import ClinicDetailsPage from './pages/ClinicDetailsPage';
import LiveTrackingPage from './pages/LiveTrackingPage';
import MyBookingsPage from './pages/MyBookingsPage';
import ProfilePage from './pages/ProfilePage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminQueuePage from './pages/admin/AdminQueuePage';
import AdminClinicPage from './pages/admin/AdminClinicPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';

const PublicLayout = () => (
  <div className="min-h-screen flex flex-col">
    <DemoBanner />
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SocketProvider>
            <Routes>
              {/* Public & Patient Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/clinics" element={<ClinicsPage />} />
                <Route path="/clinics/:id" element={<ClinicDetailsPage />} />

                <Route
                  path="/bookings"
                  element={
                    <ProtectedRoute roles={['patient']}>
                      <MyBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/track/:tokenId"
                  element={
                    <ProtectedRoute roles={['patient', 'admin']}>
                      <LiveTrackingPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute roles={['patient', 'admin']}>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Clinic Administrator Console */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="queue" element={<AdminQueuePage />} />
                <Route path="clinic" element={<AdminClinicPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer />
          </SocketProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

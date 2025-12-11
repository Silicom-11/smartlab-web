import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { ProtectedRoute, AdminRoute } from './components/layout/ProtectedRoute';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Main Pages
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { LabsPage } from './pages/labs/LabsPage';
import { LabDetailPage } from './pages/labs/LabDetailPage';
import { ReservationPage } from './pages/reservations/ReservationPage';
import { MyReservationsPage } from './pages/reservations/MyReservationsPage';
import HelpPage from './pages/HelpPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLabsPage from './pages/admin/AdminLabsPage';
import AdminLabFormPage from './pages/admin/AdminLabFormPage';
import AdminStationsPage from './pages/admin/AdminStationsPage';
import AdminStationFormPage from './pages/admin/AdminStationFormPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminReservationsPage from './pages/admin/AdminReservationsPage';

function App() {
  const { isAuthenticated, initialize } = useAuthStore();

  // Inicializar el store desde localStorage al montar el componente
  useEffect(() => {
    console.log('🚀 App - Inicializando authStore desde localStorage');
    initialize();
  }, [initialize]);

  // Debug: log del estado de autenticación
  console.log('🔍 App render - isAuthenticated:', isAuthenticated);
  console.log('🔍 localStorage token:', localStorage.getItem('token'));

  return (
    <BrowserRouter>
      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />}
        />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/labs"
          element={
            <ProtectedRoute>
              <LabsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/labs/:id"
          element={
            <ProtectedRoute>
              <LabDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reserve/:labId/:stationId"
          element={
            <ProtectedRoute>
              <ReservationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-reservations"
          element={
            <ProtectedRoute>
              <MyReservationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/help"
          element={
            <ProtectedRoute>
              <HelpPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/labs"
          element={
            <AdminRoute>
              <AdminLabsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/labs/new"
          element={
            <AdminRoute>
              <AdminLabFormPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/labs/edit/:id"
          element={
            <AdminRoute>
              <AdminLabFormPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/stations"
          element={
            <AdminRoute>
              <AdminStationsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/stations/new"
          element={
            <AdminRoute>
              <AdminStationFormPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/stations/edit/:id"
          element={
            <AdminRoute>
              <AdminStationFormPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsersPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/reservations"
          element={
            <AdminRoute>
              <AdminReservationsPage />
            </AdminRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

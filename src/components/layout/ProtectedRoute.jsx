import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

export const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user } = useAuthStore();

  console.log('🛡️ ProtectedRoute render - isAuthenticated:', isAuthenticated);
  console.log('🛡️ ProtectedRoute render - user:', user);
  console.log('🛡️ ProtectedRoute render - token in localStorage:', localStorage.getItem('token'));

  if (!isAuthenticated) {
    console.log('❌ No autenticado, redirigiendo a /login');
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    toast.error('No tienes permisos para acceder a esta página');
    return <Navigate to="/" replace />;
  }

  return children;
};

export const AdminRoute = ({ children }) => {
  return <ProtectedRoute requiredRole="ADMIN">{children}</ProtectedRoute>;
};

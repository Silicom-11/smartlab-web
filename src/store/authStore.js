import { create } from 'zustand';
import { authService } from '../services/authService';

export const useAuthStore = create((set, get) => ({
  user: authService.getCurrentUser(),
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),

  // Inicializar el store desde localStorage
  initialize: () => {
    const token = localStorage.getItem('token');
    const user = authService.getCurrentUser();
    set({
      token,
      user,
      isAuthenticated: !!token
    });
  },

  login: async (credentials) => {
    try {
      console.log('🏪 authStore.login - Iniciando...');
      const response = await authService.login(credentials);
      console.log('🏪 authStore.login - Respuesta recibida:', response);
      
      // Actualizar el estado del store inmediatamente después del login
      set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
      });
      
      console.log('🏪 authStore.login - Estado actualizado');
      console.log('🏪 authStore.login - Nuevo estado:', get());
      
      return response;
    } catch (error) {
      console.error('🏪 authStore.login - Error:', error);
      throw error;
    }
  },

  register: async (userData) => {
    try {
      const response = await authService.register(userData);
      if (response.success && response.token) {
        set({
          user: response.user,
          token: response.token,
          isAuthenticated: true,
        });
      }
      return response;
    } catch (error) {
      throw error;
    }
  },

  logout: () => {
    authService.logout();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  updateUser: (userData) => {
    set({ user: userData });
    localStorage.setItem('user', JSON.stringify(userData));
  },

  // Verificar si es admin
  isAdmin: () => {
    const { user } = get();
    return user?.role === 'ADMIN';
  },

  // Verificar si es teacher
  isTeacher: () => {
    const { user } = get();
    return user?.role === 'TEACHER';
  },

  // Verificar si es student
  isStudent: () => {
    const { user } = get();
    return user?.role === 'STUDENT';
  },
}));

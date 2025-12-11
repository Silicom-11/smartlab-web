import api from './api';

export const authService = {
  // Registro de usuario
  register: async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    return data;
  },

  // Login
  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    if (data.success && data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Obtener usuario actual
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },

  // Cambiar contraseña
  changePassword: async (passwords) => {
    const { data } = await api.put('/auth/change-password', passwords);
    return data;
  },

  // Obtener usuario de localStorage
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Verificar si está autenticado
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
};

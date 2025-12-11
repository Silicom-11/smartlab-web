import api from './api';

export const reservationService = {
  // Obtener todas las reservas (ADMIN)
  getAllReservations: async (params = {}) => {
    const { data } = await api.get('/reservations', { params });
    return data;
  },

  // Obtener reservas del usuario
  getUserReservations: async (userId, params = {}) => {
    const { data } = await api.get(`/reservations/user/${userId}`, { params });
    return data;
  },

  // Buscar reserva por código
  lookupReservation: async (code) => {
    const { data } = await api.get('/reservations/lookup', { params: { code } });
    return data;
  },

  // Obtener reserva por ID
  getReservationById: async (id) => {
    const { data } = await api.get(`/reservations/${id}`);
    return data;
  },

  // Crear reserva
  createReservation: async (reservationData) => {
    const { data } = await api.post('/reservations', reservationData);
    return data;
  },

  // Crear reserva masiva de laboratorio completo (solo profesores)
  createBulkReservation: async (bulkData) => {
    const { data } = await api.post('/reservations/bulk', bulkData);
    return data;
  },

  // Cancelar reservas masivas
  cancelBulkReservation: async (bulkData) => {
    const { data } = await api.delete('/reservations/bulk', { data: bulkData });
    return data;
  },

  // Check-in
  checkIn: async (id, method = 'manual') => {
    const { data } = await api.put(`/reservations/${id}/checkin`, { method });
    return data;
  },

  // Check-out
  checkOut: async (id, method = 'manual') => {
    const { data } = await api.put(`/reservations/${id}/checkout`, { method });
    return data;
  },

  // Cancelar reserva
  cancelReservation: async (id) => {
    const { data } = await api.delete(`/reservations/${id}`);
    return data;
  },
};

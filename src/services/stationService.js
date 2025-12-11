import api from './api';

export const stationService = {
  // Obtener todas las estaciones
  getAllStations: async (params = {}) => {
    const { data } = await api.get('/stations', { params });
    return data;
  },

  // Obtener estación por ID
  getStationById: async (id) => {
    const { data } = await api.get(`/stations/${id}`);
    return data;
  },

  // Obtener reservas activas de una estación
  getStationActiveReservations: async (id) => {
    const { data } = await api.get(`/stations/${id}/active-reservations`);
    return data;
  },

  // Crear estación (ADMIN)
  createStation: async (stationData) => {
    const { data } = await api.post('/stations', stationData);
    return data;
  },

  // Actualizar estación (ADMIN)
  updateStation: async (id, stationData) => {
    const { data } = await api.put(`/stations/${id}`, stationData);
    return data;
  },

  // Actualizar estado de estación (ADMIN)
  updateStationStatus: async (id, status) => {
    const { data } = await api.patch(`/stations/${id}/status`, { status });
    return data;
  },

  // Eliminar estación (ADMIN)
  deleteStation: async (id) => {
    const { data } = await api.delete(`/stations/${id}`);
    return data;
  },
};

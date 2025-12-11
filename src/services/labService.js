import api from './api';

export const labService = {
  // Obtener todos los laboratorios
  getAllLabs: async (params = {}) => {
    const { data } = await api.get('/labs', { params });
    return data;
  },

  // Obtener laboratorio por ID
  getLabById: async (id) => {
    const { data } = await api.get(`/labs/${id}`);
    return data;
  },

  // Obtener estadísticas de laboratorio
  getLabStats: async (id) => {
    const { data} = await api.get(`/labs/${id}/stats`);
    return data;
  },

  // Crear laboratorio (ADMIN)
  createLab: async (labData) => {
    const { data } = await api.post('/labs', labData);
    return data;
  },

  // Actualizar laboratorio (ADMIN)
  updateLab: async (id, labData) => {
    const { data } = await api.put(`/labs/${id}`, labData);
    return data;
  },

  // Eliminar laboratorio (ADMIN)
  deleteLab: async (id) => {
    const { data } = await api.delete(`/labs/${id}`);
    return data;
  },
};

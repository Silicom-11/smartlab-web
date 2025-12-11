import api from './api';

// Servicio para el chatbot
const chatbotService = {
  // Enviar mensaje al chatbot
  async sendMessage(message) {
    try {
      const response = await api.post('/chatbot/message', { message });
      return response.data;
    } catch (error) {
      console.error('Error en chatbotService.sendMessage:', error);
      throw error;
    }
  },

  // Obtener modelos disponibles
  async getModels() {
    try {
      const response = await api.get('/chatbot/models');
      return response.data;
    } catch (error) {
      console.error('Error en chatbotService.getModels:', error);
      throw error;
    }
  },

  // Obtener estadísticas de caché
  async getCacheStats() {
    try {
      const response = await api.get('/chatbot/cache-stats');
      return response.data;
    } catch (error) {
      console.error('Error en chatbotService.getCacheStats:', error);
      throw error;
    }
  }
};

export default chatbotService;

import React, { useState, useEffect, useRef } from 'react';
import chatbotService from '../../services/chatbotService';
import './ChatbotWidget.css';

const ChatbotWidget = ({ user }) => {
  const [showChatbot, setShowChatbot] = useState(false);
  const [messages, setMessages] = useState([
    { 
      from: 'bot', 
      text: '¡Hola! Soy SmartBot 🤖 ¿En qué puedo ayudarte con tus reservas de laboratorio?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll para el chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Función para enviar mensaje al chatbot (a través del backend)
  const sendToAI = async (text) => {
    setLoading(true);
    
    // Agregar mensaje del usuario inmediatamente
    setMessages((prev) => [...prev, { from: 'user', text }]);
    setInput('');

    try {
      const response = await chatbotService.sendMessage(text);
      
      // Agregar respuesta del bot
      setMessages((prev) => [
        ...prev,
        { from: 'bot', text: response.reply || 'Lo siento, no entendí 😕' },
      ]);
    } catch (error) {
      console.error('Error al usar chatbot:', error);
      setMessages((prev) => [
        ...prev,
        { from: 'bot', text: '❌ Error al conectar con el chatbot. Por favor intenta de nuevo.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!input.trim() || loading) return;
    sendToAI(input.trim());
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading && input.trim()) {
      handleSendMessage();
    }
  };

  return (
    <div className={`chatbot-widget ${showChatbot ? 'open' : ''}`}>
      {!showChatbot ? (
        <button 
          className="chatbot-trigger"
          onClick={() => setShowChatbot(true)}
          aria-label="Abrir chat"
        >
          <div className="chatbot-icon">
            <span className="bot-emoji">🤖</span>
          </div>
          <span className="chatbot-pulse"></span>
        </button>
      ) : (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">
                <span>🤖</span>
              </div>
              <div>
                <h4>SmartBot</h4>
                <span className="chatbot-status">● En línea</span>
              </div>
            </div>
            <button 
              className="chatbot-close"
              onClick={() => setShowChatbot(false)}
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>
          
          <div className="chatbot-body">
            {messages.map((msg, index) => (
              <div key={index} className={`chatbot-message ${msg.from}`}>
                {msg.from === 'bot' && (
                  <div className="message-avatar bot-avatar">
                    <span>🤖</span>
                  </div>
                )}
                <div className="message-bubble">
                  {msg.text}
                </div>
                {msg.from === 'user' && (
                  <div className="message-avatar user-avatar">
                    <span>{user?.firstName?.[0]?.toUpperCase() || user?.username?.[0]?.toUpperCase() || 'U'}</span>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="chatbot-message bot">
                <div className="message-avatar bot-avatar">
                  <span>🤖</span>
                </div>
                <div className="message-bubble typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          
          <div className="chatbot-footer">
            <input 
              type="text" 
              placeholder="Escribe tu mensaje..." 
              className="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
            />
            <button 
              className="chatbot-send-btn"
              onClick={handleSendMessage}
              disabled={loading || !input.trim()}
              aria-label="Enviar mensaje"
            >
              📤
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatbotWidget;

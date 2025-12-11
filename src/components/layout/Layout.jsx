import React from 'react';
import { Navbar } from './Navbar';
import ChatbotWidget from '../chatbot/ChatbotWidget';

export const Layout = ({ children }) => {
  // Obtener usuario del localStorage para pasarlo al chatbot
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      
      {/* Mostrar chatbot solo cuando el usuario esté autenticado */}
      {isAuthenticated && <ChatbotWidget user={user} />}
    </div>
  );
};

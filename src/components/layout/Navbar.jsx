import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Menu, X, LogOut, User, Settings, LayoutDashboard, FlaskConical, Calendar, Sparkles, HelpCircle } from 'lucide-react';
import { getFullName, getInitials, getAvatarColor } from '../../utils/helpers';

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Verificar si el usuario es admin
  const isAdmin = user?.role === 'ADMIN';

  const navLinks = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/labs', label: 'Laboratorios', icon: FlaskConical },
    { to: '/my-reservations', label: 'Mis Reservas', icon: Calendar },
    { to: '/help', label: 'Ayuda', icon: HelpCircle },
  ];

  if (isAdmin) {
    navLinks.push({ to: '/admin', label: 'Admin', icon: Settings });
  }

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white shadow-lg border-b-2 border-primary-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="p-2 bg-gradient-primary rounded-xl shadow-glow group-hover:scale-110 transition-transform">
                <FlaskConical className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-2xl font-black bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                  SmartLab
                </span>
                <div className="flex items-center gap-1">
                  <Sparkles size={10} className="text-primary-500" />
                  <span className="text-xs font-semibold text-gray-500">Lab Management</span>
                </div>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-2 px-5 py-2 rounded-xl font-semibold transition-all ${
                    active
                      ? 'bg-gradient-primary text-white shadow-lg scale-105'
                      : 'text-gray-700 hover:bg-gray-100 hover:scale-105'
                  }`}
                >
                  <Icon size={20} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex md:items-center">
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-gray-100 transition-all hover:scale-105 group"
              >
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-110 transition-transform`}>
                  {getInitials(user || { firstName: 'U', lastName: 'ser' })}
                </div>
                <div className="text-left">
                  <span className="block text-sm font-bold text-gray-900">{getFullName(user)}</span>
                  <span className="block text-xs font-medium text-gray-500">{user?.role || 'USER'}</span>
                </div>
              </button>

              {/* Dropdown */}
              {isProfileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsProfileOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border-2 border-gray-100 py-2 z-20">
                    <Link
                      to="/profile"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition-colors group"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                        <User size={18} className="text-blue-600" />
                      </div>
                      <span className="font-semibold text-gray-900">Mi Perfil</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 transition-colors group"
                    >
                      <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors">
                        <LogOut size={18} className="text-red-600" />
                      </div>
                      <span className="font-semibold text-red-600">Cerrar Sesión</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-xl text-gray-700 hover:bg-gray-100 transition-all hover:scale-110"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t-2 border-primary-200 bg-gradient-to-b from-gray-50 to-white">
          <div className="px-3 pt-3 pb-4 space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${
                    active
                      ? 'bg-gradient-primary text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Icon size={20} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="border-t-2 border-gray-200 px-3 py-4">
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-100 rounded-xl mb-3">
              <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                {getInitials(user || { firstName: 'U', lastName: 'ser' })}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">{getFullName(user)}</p>
                <p className="text-xs font-medium text-gray-500">{user?.email}</p>
              </div>
            </div>
            <Link
              to="/profile"
              className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-blue-50 transition-colors group mb-2"
              onClick={() => setIsMenuOpen(false)}
            >
              <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                <User size={20} className="text-blue-600" />
              </div>
              <span className="font-semibold text-gray-900">Mi Perfil</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 transition-colors group"
            >
              <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors">
                <LogOut size={20} className="text-red-600" />
              </div>
              <span className="font-semibold text-red-600">Cerrar Sesión</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

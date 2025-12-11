import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { FlaskConical, Mail, Lock, ArrowRight, Sparkles, Atom, Microscope } from 'lucide-react';

export const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    console.log('🔐 Intentando login con:', formData);

    try {
      const response = await login(formData);
      console.log('✅ Login exitoso:', response);
      console.log('✅ Token en localStorage:', localStorage.getItem('token'));
      console.log('✅ User en localStorage:', localStorage.getItem('user'));
      console.log('✅ Navegando a /');
      navigate('/', { replace: true });
    } catch (err) {
      console.error('❌ Error en login:', err);
      console.error('❌ Error response:', err.response);
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary-600 via-secondary-600 to-accent-600 flex items-center justify-center px-4 py-12">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating Particles */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDuration: '4s' }}></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-secondary-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDuration: '6s' }}></div>
        <div className="absolute -bottom-32 left-40 w-72 h-72 bg-accent-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDuration: '5s' }}></div>
        
        {/* Floating Icons */}
        <Atom className="absolute top-1/4 left-1/4 w-8 h-8 text-white/10 animate-pulse" style={{ animationDuration: '3s' }} />
        <Microscope className="absolute top-1/3 right-1/4 w-10 h-10 text-white/10 animate-pulse" style={{ animationDuration: '4s' }} />
        <FlaskConical className="absolute bottom-1/4 left-1/3 w-12 h-12 text-white/10 animate-pulse" style={{ animationDuration: '5s' }} />
      </div>

      <div className="max-w-6xl w-full relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <div className="hidden lg:block text-white space-y-6 animate-slide-in-right">
          <div className="inline-flex items-center gap-3 px-4 py-2 glass rounded-full">
            <Sparkles className="w-5 h-5 text-yellow-300" />
            <span className="text-sm font-medium">Innovación en Gestión de Laboratorios</span>
          </div>

          <h1 className="text-6xl font-bold leading-tight">
            Bienvenido a
            <span className="block mt-2 bg-gradient-to-r from-white via-primary-100 to-accent-200 bg-clip-text text-transparent">
              SmartLab
            </span>
          </h1>

          <p className="text-xl text-white/95 leading-relaxed font-medium">
            Sistema inteligente para la administración de laboratorios académicos. 
            Reserva estaciones, gestiona equipos y optimiza tu experiencia educativa.
          </p>

          <div className="space-y-4 pt-4">
            <div className="flex items-start gap-4 glass p-4 rounded-xl hover-lift">
              <div className="w-12 h-12 rounded-lg bg-gradient-primary flex items-center justify-center flex-shrink-0">
                <FlaskConical className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white drop-shadow-lg">Reservas Inteligentes</h3>
                <p className="text-sm text-gray-100 font-semibold drop-shadow">Sistema de franjas horarias optimizado</p>
              </div>
            </div>

            <div className="flex items-start gap-4 glass p-4 rounded-xl hover-lift">
              <div className="w-12 h-12 rounded-lg bg-gradient-secondary flex items-center justify-center flex-shrink-0">
                <Microscope className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white drop-shadow-lg">Gestión de Equipos</h3>
                <p className="text-sm text-gray-100 font-semibold drop-shadow">Control completo de laboratorios</p>
              </div>
            </div>

            <div className="flex items-start gap-4 glass p-4 rounded-xl hover-lift">
              <div className="w-12 h-12 rounded-lg bg-gradient-accent flex items-center justify-center flex-shrink-0">
                <Atom className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white drop-shadow-lg">Análisis en Tiempo Real</h3>
                <p className="text-sm text-gray-100 font-semibold drop-shadow">Estadísticas y reportes detallados</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full max-w-md mx-auto animate-scale-in">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 glass rounded-3xl mb-4 shadow-glow">
              <FlaskConical className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">SmartLab</h1>
            <p className="text-primary-100 mt-2">Gestión de Laboratorios</p>
          </div>

          {/* Form Card with Glassmorphism */}
          <div className="card-glass backdrop-blur-xl border-2 border-white/20">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Iniciar Sesión</h2>
              <p className="text-gray-600">Accede a tu cuenta de SmartLab</p>
            </div>

            {error && (
              <div className="mb-6 animate-slide-in-up">
                <Alert type="error" message={error} onClose={() => setError('')} />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Correo Electrónico
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-primary rounded-xl opacity-0 group-focus-within:opacity-100 blur transition-opacity"></div>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-4 text-gray-400 group-focus-within:text-primary-600 transition-colors z-10" size={20} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="input-field pl-12 relative z-10"
                      placeholder="tu@email.com"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Contraseña
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-primary rounded-xl opacity-0 group-focus-within:opacity-100 blur transition-opacity"></div>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-4 text-gray-400 group-focus-within:text-primary-600 transition-colors z-10" size={20} />
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="input-field pl-12 relative z-10"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {loading ? (
                  <>
                    <div className="spinner w-5 h-5 border-2"></div>
                    <span>Iniciando sesión...</span>
                  </>
                ) : (
                  <>
                    <span>Iniciar Sesión</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600">
                ¿No tienes cuenta?{' '}
                <Link 
                  to="/register" 
                  className="text-gradient font-semibold hover:underline transition-all"
                >
                  Regístrate aquí
                </Link>
              </p>
            </div>

            {/* Demo Credentials */}
            <div className="mt-8 p-5 neuro-inset rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary-600" />
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Credenciales de Prueba</p>
              </div>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-lg">
                  <span className="font-semibold">Admin:</span>
                  <span className="font-mono text-primary-700">admin@smartlab.com</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-lg">
                  <span className="font-semibold">Password:</span>
                  <span className="font-mono text-primary-700">Admin123!</span>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between p-2 bg-white/50 rounded-lg">
                    <span className="font-semibold">Estudiante:</span>
                    <span className="font-mono text-accent-700">juan.perez@smartlab.com</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

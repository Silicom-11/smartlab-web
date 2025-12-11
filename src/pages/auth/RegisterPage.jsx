import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Alert } from '../../components/ui/Alert';
import { FlaskConical, Mail, Lock, User as UserIcon, ArrowLeft, CheckCircle2, Shield, Sparkles } from 'lucide-react';

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const register = useAuthStore((state) => state.register);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      await register({ ...registerData, role: 'STUDENT' });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    const { password } = formData;
    if (!password) return { strength: 0, label: '', color: '' };
    
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return { strength, label: 'Débil', color: 'bg-danger-500' };
    if (strength <= 3) return { strength, label: 'Media', color: 'bg-warning-500' };
    return { strength, label: 'Fuerte', color: 'bg-success-500' };
  };

  const pwStrength = passwordStrength();

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-secondary-600 via-primary-600 to-accent-600 flex items-center justify-center px-4 py-12">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 right-10 w-96 h-96 bg-secondary-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDuration: '5s' }}></div>
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-primary-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDuration: '6s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDuration: '7s' }}></div>
      </div>

      <div className="max-w-6xl w-full relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Benefits */}
        <div className="hidden lg:block text-white space-y-8 animate-slide-in-right">
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 glass px-4 py-2 rounded-full hover-lift transition-smooth text-sm font-medium"
          >
            <ArrowLeft size={16} />
            Volver al inicio de sesión
          </button>

          <div>
            <div className="inline-flex items-center gap-3 px-4 py-2 glass rounded-full mb-6">
              <Sparkles className="w-5 h-5 text-yellow-300" />
              <span className="text-sm font-medium">Únete a SmartLab</span>
            </div>

            <h1 className="text-5xl font-bold leading-tight mb-4">
              Comienza tu
              <span className="block mt-2 bg-gradient-to-r from-white via-secondary-100 to-accent-200 bg-clip-text text-transparent">
                Experiencia SmartLab
              </span>
            </h1>

            <p className="text-xl text-white/95 font-medium">
              Crea tu cuenta y accede a todas las funcionalidades del sistema de gestión de laboratorios.
            </p>
          </div>

          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-4 glass p-4 rounded-xl hover-lift">
              <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-white drop-shadow-lg">Reserva Fácil y Rápida</h3>
                <p className="text-sm text-gray-100 font-semibold drop-shadow">Reserva estaciones de laboratorio en segundos</p>
              </div>
            </div>

            <div className="flex items-center gap-4 glass p-4 rounded-xl hover-lift">
              <div className="w-12 h-12 rounded-full bg-gradient-secondary flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-white drop-shadow-lg">Seguro y Confiable</h3>
                <p className="text-sm text-gray-100 font-semibold drop-shadow">Tus datos están protegidos con encriptación</p>
              </div>
            </div>

            <div className="flex items-center gap-4 glass p-4 rounded-xl hover-lift">
              <div className="w-12 h-12 rounded-full bg-gradient-accent flex items-center justify-center flex-shrink-0">
                <FlaskConical className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-white drop-shadow-lg">Acceso 24/7</h3>
                <p className="text-sm text-gray-100 font-semibold drop-shadow">Gestiona tus reservas desde cualquier lugar</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Register Form */}
        <div className="w-full max-w-md mx-auto animate-scale-in">
          {/* Mobile Back Button */}
          <button
            onClick={() => navigate('/login')}
            className="lg:hidden mb-4 flex items-center gap-2 text-white glass px-4 py-2 rounded-full text-sm"
          >
            <ArrowLeft size={16} />
            Volver
          </button>

          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 glass rounded-3xl mb-4 shadow-glow-purple">
              <FlaskConical className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">Crear Cuenta</h1>
            <p className="text-primary-100 mt-2">Únete a SmartLab</p>
          </div>

          {/* Form Card */}
          <div className="card-glass backdrop-blur-xl border-2 border-white/20">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Registro</h2>
              <p className="text-gray-600">Completa tus datos para comenzar</p>
            </div>

            {error && (
              <div className="mb-6 animate-slide-in-up">
                <Alert type="error" message={error} onClose={() => setError('')} />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Nombre Completo
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-secondary rounded-xl opacity-0 group-focus-within:opacity-100 blur transition-opacity"></div>
                  <div className="relative flex items-center">
                    <UserIcon className="absolute left-4 text-gray-400 group-focus-within:text-secondary-600 transition-colors z-10" size={20} />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="input-field pl-12 relative z-10"
                      placeholder="Juan Pérez García"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Correo Electrónico
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-secondary rounded-xl opacity-0 group-focus-within:opacity-100 blur transition-opacity"></div>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-4 text-gray-400 group-focus-within:text-secondary-600 transition-colors z-10" size={20} />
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
                  <div className="absolute inset-0 bg-gradient-secondary rounded-xl opacity-0 group-focus-within:opacity-100 blur transition-opacity"></div>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-4 text-gray-400 group-focus-within:text-secondary-600 transition-colors z-10" size={20} />
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="input-field pl-12 relative z-10"
                      placeholder="Mínimo 6 caracteres"
                      required
                    />
                  </div>
                </div>
                {formData.password && (
                  <div className="mt-2 animate-slide-in-up">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-600">Seguridad:</span>
                      <span className={`text-xs font-semibold ${
                        pwStrength.strength <= 2 ? 'text-danger-600' : 
                        pwStrength.strength <= 3 ? 'text-warning-600' : 
                        'text-success-600'
                      }`}>
                        {pwStrength.label}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${pwStrength.color} transition-all duration-300`}
                        style={{ width: `${(pwStrength.strength / 5) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Confirmar Contraseña
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-secondary rounded-xl opacity-0 group-focus-within:opacity-100 blur transition-opacity"></div>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-4 text-gray-400 group-focus-within:text-secondary-600 transition-colors z-10" size={20} />
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="input-field pl-12 relative z-10"
                      placeholder="Repite la contraseña"
                      required
                    />
                  </div>
                </div>
                {formData.confirmPassword && (
                  <div className="flex items-center gap-2 mt-2 text-xs">
                    {formData.password === formData.confirmPassword ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-success-600" />
                        <span className="text-success-600 font-medium">Las contraseñas coinciden</span>
                      </>
                    ) : (
                      <>
                        <div className="w-4 h-4 rounded-full bg-danger-100 flex items-center justify-center">
                          <span className="text-danger-600 text-xs">✕</span>
                        </div>
                        <span className="text-danger-600 font-medium">Las contraseñas no coinciden</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="spinner w-5 h-5 border-2"></div>
                    <span>Creando cuenta...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Crear Cuenta</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                ¿Ya tienes cuenta?{' '}
                <Link 
                  to="/login" 
                  className="text-gradient font-semibold hover:underline transition-all"
                >
                  Inicia sesión aquí
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

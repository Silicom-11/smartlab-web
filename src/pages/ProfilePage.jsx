import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { Spinner } from '../components/ui/Spinner';
import { useAuthStore } from '../store/authStore';
import { 
  User, Mail, Calendar, Shield, Edit2, Save, X, ArrowLeft, 
  Lock, CheckCircle, Sparkles, Award, Info 
} from 'lucide-react';
import { formatDate } from '../utils/dateUtils';
import api from '../services/api';
import toast from 'react-hot-toast';

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);

      // Validar si se está cambiando la contraseña
      if (formData.newPassword) {
        if (!formData.currentPassword) {
          toast.error('Ingresa tu contraseña actual');
          return;
        }
        if (formData.newPassword !== formData.confirmPassword) {
          toast.error('Las contraseñas no coinciden');
          return;
        }
        if (formData.newPassword.length < 6) {
          toast.error('La nueva contraseña debe tener al menos 6 caracteres');
          return;
        }
      }

      // Preparar datos para actualizar
      const updateData = {
        name: formData.name,
        email: formData.email
      };

      // Si hay cambio de contraseña, agregar campos
      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      const response = await api.put('/users/profile', updateData);
      
      if (response.data.success) {
        updateUser(response.data.user);
        toast.success('Perfil actualizado exitosamente');
        setIsEditing(false);
        
        // Limpiar campos de contraseña
        setFormData({
          ...formData,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Error al actualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      ADMIN: { variant: 'error', label: 'Administrador', icon: Award, gradient: 'bg-gradient-to-r from-purple-500 to-pink-500' },
      TEACHER: { variant: 'warning', label: 'Profesor', icon: Shield, gradient: 'bg-gradient-to-r from-blue-500 to-cyan-500' },
      STUDENT: { variant: 'success', label: 'Estudiante', icon: Sparkles, gradient: 'bg-gradient-to-r from-green-500 to-emerald-500' }
    };
    const config = roleConfig[role] || { variant: 'default', label: role, icon: User, gradient: 'bg-gradient-primary' };
    const IconComponent = config.icon;
    return (
      <div className="flex items-center gap-2">
        <div className={`p-2 ${config.gradient} rounded-lg`}>
          <IconComponent className="w-4 h-4 text-white" />
        </div>
        <Badge variant={config.variant}>{config.label}</Badge>
      </div>
    );
  };

  if (!user) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="spinner w-16 h-16 border-4 mx-auto"></div>
            <p className="text-gray-600 font-medium animate-pulse">Cargando perfil...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slide-in-up">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors font-medium group mb-6"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Volver
        </button>

        {/* Header */}
        <div className="card-glass p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-primary rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-primary rounded-xl shadow-glow">
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">Mi Perfil</h1>
                <p className="text-gray-600 mt-1 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-500" />
                  Gestiona tu información personal y preferencias
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="card-glass sticky top-6">
              <div className="flex flex-col items-center p-6">
                {/* Avatar with Gradient */}
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-primary rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
                  <div className="relative w-32 h-32 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-glow hover-scale transition-transform">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                </div>
                
                <h2 className="text-2xl font-bold text-gray-900 text-center mt-6">{user.name}</h2>
                <p className="text-sm text-gray-600 mt-2 font-mono">{user.email}</p>
                
                <div className="mt-4">
                  {getRoleBadge(user.role)}
                </div>

                {/* Account Info */}
                <div className="w-full mt-6 pt-6 border-t border-gray-200 space-y-4">
                  <div className="neuro-inset p-4 rounded-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 font-medium">Estado de Cuenta</span>
                      <Badge variant={user.active ? 'success' : 'error'}>
                        {user.active ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="neuro-inset p-4 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-primary-600" />
                      <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Miembro desde</span>
                    </div>
                    <p className="font-bold text-gray-900 text-lg">
                      {formatDate(user.createdAt)}
                    </p>
                  </div>
                </div>

                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn-primary w-full mt-6 flex items-center justify-center gap-2"
                  >
                    <Edit2 size={16} />
                    Editar Perfil
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Information Card */}
          <div className="lg:col-span-2">
            <div className="card-glass">
              <div className="flex items-center gap-3 p-6 border-b border-gray-200">
                <div className="p-2 bg-gradient-secondary rounded-lg">
                  <Info className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Información Personal</h2>
              </div>
              
              <div className="p-6">
                {!isEditing ? (
                  // View Mode
                  <div className="space-y-4">
                    <div className="neuro-inset p-5 rounded-xl hover-scale transition-smooth">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-primary-100 rounded-lg">
                          <User size={18} className="text-primary-600" />
                        </div>
                        <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                          Nombre Completo
                        </label>
                      </div>
                      <p className="text-lg font-semibold text-gray-900 ml-11">{user.name}</p>
                    </div>

                    <div className="neuro-inset p-5 rounded-xl hover-scale transition-smooth">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-secondary-100 rounded-lg">
                          <Mail size={18} className="text-secondary-600" />
                        </div>
                        <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                          Correo Electrónico
                        </label>
                      </div>
                      <p className="text-lg font-semibold text-gray-900 font-mono ml-11">{user.email}</p>
                    </div>

                    <div className="neuro-inset p-5 rounded-xl hover-scale transition-smooth">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-accent-100 rounded-lg">
                          <Shield size={18} className="text-accent-600" />
                        </div>
                        <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                          Rol en el Sistema
                        </label>
                      </div>
                      <div className="ml-11">{getRoleBadge(user.role)}</div>
                    </div>

                    <div className="neuro-inset p-5 rounded-xl hover-scale transition-smooth">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-warning-100 rounded-lg">
                          <Calendar size={18} className="text-warning-600" />
                        </div>
                        <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                          Fecha de Registro
                        </label>
                      </div>
                      <p className="text-lg font-semibold text-gray-900 ml-11">{formatDate(user.createdAt)}</p>
                    </div>
                  </div>
                ) : (
                  // Edit Mode
                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="alert alert-info animate-slide-in-up">
                      <Info className="w-5 h-5" />
                      <span>Completa solo los campos que desees actualizar</span>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wide">
                        Nombre Completo *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Tu nombre completo"
                        required
                        className="input-field"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wide">
                        Correo Electrónico *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="tu@email.com"
                        required
                        className="input-field"
                      />
                    </div>

                    <div className="pt-6 border-t-2 border-gray-200">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-gradient-to-r from-danger-500 to-danger-600 rounded-lg">
                          <Lock className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">
                          Cambiar Contraseña (Opcional)
                        </h3>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">
                            Contraseña Actual
                          </label>
                          <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-danger-600 transition-colors" size={18} />
                            <input
                              type="password"
                              name="currentPassword"
                              value={formData.currentPassword}
                              onChange={handleChange}
                              placeholder="••••••••"
                              className="input-field pl-12"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">
                            Nueva Contraseña
                          </label>
                          <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-success-600 transition-colors" size={18} />
                            <input
                              type="password"
                              name="newPassword"
                              value={formData.newPassword}
                              onChange={handleChange}
                              placeholder="••••••••"
                              className="input-field pl-12"
                            />
                          </div>
                          <p className="text-xs text-gray-500 flex items-center gap-1 ml-1">
                            <Info size={12} />
                            Mínimo 6 caracteres
                          </p>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">
                            Confirmar Nueva Contraseña
                          </label>
                          <div className="relative group">
                            <CheckCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-success-600 transition-colors" size={18} />
                            <input
                              type="password"
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              placeholder="••••••••"
                              className="input-field pl-12"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-6">
                      <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {loading ? (
                          <>
                            <div className="spinner w-5 h-5 border-2"></div>
                            <span>Guardando...</span>
                          </>
                        ) : (
                          <>
                            <Save size={18} />
                            <span>Guardar Cambios</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={loading}
                        className="btn-secondary flex items-center gap-2"
                      >
                        <X size={18} />
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Security Info */}
            {!isEditing && (
              <div className="card-glass mt-6">
                <div className="flex items-center gap-3 p-6 border-b border-gray-200">
                  <div className="p-2 bg-gradient-to-r from-success-500 to-success-600 rounded-lg">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Seguridad de la Cuenta</h2>
                </div>
                
                <div className="p-6 space-y-4">
                  <div className="alert alert-info">
                    <Lock className="w-5 h-5" />
                    <span>Tu contraseña está encriptada y segura. Nunca la compartas con nadie.</span>
                  </div>
                  
                  <div className="neuro-inset p-5 rounded-xl">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-success-100 rounded-lg flex-shrink-0">
                        <Shield className="w-5 h-5 text-success-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 mb-3">
                          Consejos de Seguridad
                        </p>
                        <ul className="space-y-2 text-sm text-gray-700">
                          <li className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-success-600 flex-shrink-0" />
                            <span>Usa una contraseña única y segura</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-success-600 flex-shrink-0" />
                            <span>No compartas tu cuenta con otros usuarios</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-success-600 flex-shrink-0" />
                            <span>Cierra sesión al usar computadoras públicas</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-success-600 flex-shrink-0" />
                            <span>Actualiza tu contraseña periódicamente</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

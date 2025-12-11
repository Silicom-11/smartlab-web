import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Shield, GraduationCap, User as UserIcon, Search, Edit2, ArrowLeft, Sparkles } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/dateUtils';

export default function AdminUsersPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editModal, setEditModal] = useState({ isOpen: false, user: null });
  const [newRole, setNewRole] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, roleFilter, users]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      setUsers(response.data.data || []);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        user.name?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term)
      );
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    setFilteredUsers(filtered);
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      ADMIN: { variant: 'error', label: 'Administrador', icon: Shield },
      TEACHER: { variant: 'warning', label: 'Profesor', icon: GraduationCap },
      STUDENT: { variant: 'info', label: 'Estudiante', icon: UserIcon }
    };

    const config = roleConfig[role] || roleConfig.STUDENT;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const openEditModal = (user) => {
    setEditModal({ isOpen: true, user });
    setNewRole(user.role);
  };

  const handleUpdateRole = async () => {
    try {
      await api.put(`/users/${editModal.user.id}/role`, { role: newRole });
      toast.success('Rol actualizado exitosamente');
      setEditModal({ isOpen: false, user: null });
      loadUsers();
    } catch (error) {
      console.error('Error updating role:', error);
      toast.error(error.response?.data?.message || 'Error al actualizar rol');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="spinner w-16 h-16 border-4 mb-4"></div>
        <p className="text-lg font-semibold text-gray-600 animate-pulse">Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="card-glass p-6 mb-8 animate-slide-in-up">
          <button 
            onClick={() => navigate('/admin')}
            className="flex items-center gap-2 text-gray-700 hover:text-primary-600 transition-colors mb-4 group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Volver al Panel</span>
          </button>
          
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-glow">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Gestión de Usuarios</h1>
              <p className="mt-1 text-gray-600 flex items-center gap-2">
                <Sparkles size={16} className="text-blue-600" />
                Administra los usuarios del sistema
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '100ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total Usuarios</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">{users.length}</p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '200ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Administradores</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">
                  {users.filter(u => u.role === 'ADMIN').length}
                </p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '300ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl shadow-lg">
                <GraduationCap className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Profesores</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">
                  {users.filter(u => u.role === 'TEACHER').length}
                </p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '400ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
                <UserIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Estudiantes</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">
                  {users.filter(u => u.role === 'STUDENT').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card-glass p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nombre o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-12 w-full"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">Todos los roles</option>
              <option value="ADMIN">Administradores</option>
              <option value="TEACHER">Profesores</option>
              <option value="STUDENT">Estudiantes</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="card-glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-800 to-gray-900">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Usuario</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Rol</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Registro</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredUsers.map((user, idx) => (
                  <tr key={user.id || user._id} className="hover:bg-blue-50 transition-colors animate-slide-in-up" style={{animationDelay: `${idx * 30}ms`}}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                          <span className="text-white font-bold text-lg">
                            {user.name?.charAt(0).toUpperCase() || 'U'}
                          </span>
                        </div>
                        <span className="font-bold text-gray-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700 font-medium">{user.email}</td>
                    <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium text-sm">
                      {user.createdAt ? formatDate(user.createdAt) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => openEditModal(user)}
                        className="btn-primary inline-flex items-center gap-2 px-4 py-2"
                      >
                        <Edit2 className="w-4 h-4" />
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Edit Role Modal */}
        <Modal
          isOpen={editModal.isOpen}
          onClose={() => setEditModal({ isOpen: false, user: null })}
          title="Cambiar Rol de Usuario"
          size="sm"
        >
          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              Usuario: <span className="font-semibold">{editModal.user?.name}</span>
            </p>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nuevo Rol</label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="input-field"
            >
              <option value="STUDENT">Estudiante</option>
              <option value="TEACHER">Profesor</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setEditModal({ isOpen: false, user: null })}
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancelar
            </button>
            <button 
              onClick={handleUpdateRole} 
              className="btn-primary flex-1 px-4 py-2"
            >
              Actualizar Rol
            </button>
          </div>
        </Modal>
      </div>
    </div>
  );
}

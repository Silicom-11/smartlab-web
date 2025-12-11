import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  FlaskConical, 
  Monitor, 
  Calendar,
  TrendingUp,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  BarChart3,
  ArrowLeft,
  Sparkles,
  Eye
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { Badge } from '../../components/ui/Badge';
import { labService } from '../../services/labService';
import { stationService } from '../../services/stationService';
import { reservationService } from '../../services/reservationService';
import { formatDate, formatTime } from '../../utils/dateUtils';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLabs: 0,
    totalStations: 0,
    totalReservations: 0,
    activeReservations: 0,
    pendingReservations: 0,
    completedReservations: 0,
    cancelledReservations: 0,
    utilizationRate: 0
  });
  const [recentReservations, setRecentReservations] = useState([]);
  const [labsWithStats, setLabsWithStats] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Cargar datos en paralelo
      const [labsRes, stationsRes, reservationsRes] = await Promise.all([
        labService.getAllLabs(),
        stationService.getAllStations(),
        reservationService.getAllReservations()
      ]);

      const labs = labsRes.labs || labsRes.data || [];
      const stations = stationsRes.stations || stationsRes.data || [];
      const reservations = reservationsRes.reservations || reservationsRes.data || [];

      // Calcular estadísticas (los estados están en minúsculas: booked, checked_in, finished, cancelled, no_show)
      const activeReservations = reservations.filter(r => 
        r.status === 'booked' || r.status === 'checked_in'
      ).length;
      const pendingReservations = reservations.filter(r => r.status === 'booked').length;
      const completedReservations = reservations.filter(r => r.status === 'finished').length;
      const cancelledReservations = reservations.filter(r => r.status === 'cancelled').length;

      // Calcular tasa de utilización (reservas activas/pendientes vs total de estaciones)
      const utilizationRate = stations.length > 0 
        ? ((activeReservations + pendingReservations) / stations.length) * 100 
        : 0;

      // Obtener usuarios únicos de las reservas
      const uniqueUsers = new Set(reservations.map(r => r.user?._id || r.user));

      setStats({
        totalUsers: uniqueUsers.size,
        totalLabs: labs.length,
        totalStations: stations.length,
        totalReservations: reservations.length,
        activeReservations,
        pendingReservations,
        completedReservations,
        cancelledReservations,
        utilizationRate: utilizationRate.toFixed(1)
      });

      // Últimas 10 reservas
      const sorted = [...reservations].sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
      setRecentReservations(sorted.slice(0, 10));

      // Estadísticas por laboratorio
      const labStats = labs.map(lab => {
        const labStations = stations.filter(s => s.lab?._id === lab._id || s.labId === lab._id);
        const labReservations = reservations.filter(r => {
          const stationId = r.station?._id || r.station;
          return labStations.some(s => s._id === stationId);
        });
        
        return {
          ...lab,
          stationCount: labStations.length,
          reservationCount: labReservations.length,
          activeCount: labReservations.filter(r => r.status === 'ACTIVE').length
        };
      });

      setLabsWithStats(labStats);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Error al cargar datos del dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      booked: { variant: 'warning', label: 'Reservado' },
      checked_in: { variant: 'success', label: 'En Uso' },
      finished: { variant: 'default', label: 'Finalizado' },
      cancelled: { variant: 'error', label: 'Cancelado' },
      no_show: { variant: 'error', label: 'No Asistió' }
    };

    const config = statusConfig[status] || { variant: 'default', label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="spinner w-16 h-16 border-4 mb-4"></div>
        <p className="text-lg font-semibold text-gray-600 animate-pulse">Cargando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="card-glass p-6 mb-8 animate-slide-in-up">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-700 hover:text-primary-600 transition-colors mb-4 group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Volver al Inicio</span>
          </button>
          
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-primary rounded-2xl shadow-glow">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Panel de Administración</h1>
              <p className="mt-1 text-gray-600 flex items-center gap-2">
                <Sparkles size={16} className="text-primary-600" />
                Vista completa del sistema SmartLab
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards - Main KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <div 
            onClick={() => navigate('/admin/users')}
            className="card-glass p-6 cursor-pointer hover-lift transition-smooth animate-slide-in-up group"
            style={{animationDelay: '100ms'}}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                <Users className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Usuarios Activos</p>
            <p className="text-4xl font-bold text-gray-900 mt-2">{stats.totalUsers}</p>
            <div className="mt-3 flex items-center gap-2 text-blue-600">
              <Eye size={16} />
              <span className="text-sm font-medium">Ver gestión</span>
            </div>
          </div>

          {/* Total Labs */}
          <div 
            onClick={() => navigate('/admin/labs')}
            className="card-glass p-6 cursor-pointer hover-lift transition-smooth animate-slide-in-up group"
            style={{animationDelay: '200ms'}}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                <FlaskConical className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Laboratorios</p>
            <p className="text-4xl font-bold text-gray-900 mt-2">{stats.totalLabs}</p>
            <div className="mt-3 flex items-center gap-2 text-purple-600">
              <Eye size={16} />
              <span className="text-sm font-medium">Ver gestión</span>
            </div>
          </div>

          {/* Total Stations */}
          <div 
            onClick={() => navigate('/admin/stations')}
            className="card-glass p-6 cursor-pointer hover-lift transition-smooth animate-slide-in-up group"
            style={{animationDelay: '300ms'}}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                <Monitor className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Estaciones</p>
            <p className="text-4xl font-bold text-gray-900 mt-2">{stats.totalStations}</p>
            <div className="mt-3 flex items-center gap-2 text-green-600">
              <Eye size={16} />
              <span className="text-sm font-medium">Ver gestión</span>
            </div>
          </div>

          {/* Total Reservations */}
          <div 
            onClick={() => navigate('/admin/reservations')}
            className="card-glass p-6 cursor-pointer hover-lift transition-smooth animate-slide-in-up group"
            style={{animationDelay: '400ms'}}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                <Calendar className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Reservas Totales</p>
            <p className="text-4xl font-bold text-gray-900 mt-2">{stats.totalReservations}</p>
            <div className="mt-3 flex items-center gap-2 text-orange-600">
              <Eye size={16} />
              <span className="text-sm font-medium">Ver gestión</span>
            </div>
          </div>
          </div>

        {/* Reservation Stats - Secondary KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="neuro p-5 rounded-xl bg-white hover-scale transition-smooth">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-green-100 rounded-lg">
                <Activity className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Activas</p>
                <p className="text-3xl font-bold text-green-600">{stats.activeReservations}</p>
              </div>
            </div>
          </div>

          <div className="neuro p-5 rounded-xl bg-white hover-scale transition-smooth">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-yellow-100 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Pendientes</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pendingReservations}</p>
              </div>
            </div>
          </div>

          <div className="neuro p-5 rounded-xl bg-white hover-scale transition-smooth">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Completadas</p>
                <p className="text-3xl font-bold text-blue-600">{stats.completedReservations}</p>
              </div>
            </div>
          </div>

          <div className="neuro p-5 rounded-xl bg-white hover-scale transition-smooth">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-100 rounded-lg">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Canceladas</p>
                <p className="text-3xl font-bold text-red-600">{stats.cancelledReservations}</p>
              </div>
            </div>
          </div>
          </div>

        {/* Utilization Rate - Destacado */}
        <div className="card-glass p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full blur-3xl opacity-10"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Tasa de Utilización</h3>
                  <p className="text-sm text-gray-600">Porcentaje de estaciones actualmente en uso</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-6xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  {stats.utilizationRate}%
                </p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 shadow-inner">
              <div 
                className="bg-gradient-to-r from-indigo-600 to-purple-600 h-4 rounded-full transition-all duration-1000 shadow-lg" 
                style={{ width: `${Math.min(stats.utilizationRate, 100)}%` }}
              ></div>
            </div>
          </div>
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Reservations */}
          <div className="card-glass p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-accent rounded-lg">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Reservas Recientes</h3>
              </div>
              <button 
                onClick={() => navigate('/admin/reservations')}
                className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-semibold transition-colors group"
              >
                <span>Ver todas</span>
                <ArrowLeft size={16} className="rotate-180 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {recentReservations.length === 0 ? (
                <div className="text-center py-12">
                  <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No hay reservas recientes</p>
                </div>
              ) : (
                recentReservations.map((reservation, idx) => {
                  // Manejar diferentes estructuras de datos
                  const userName = reservation.user?.name || 
                                 reservation.user?.firstName || 
                                 reservation.userId?.name || 
                                 reservation.userId?.firstName ||
                                 'Usuario desconocido';
                  const stationName = reservation.station?.name || 
                                    reservation.stationId?.name || 
                                    'Estación';
                  
                  return (
                    <div 
                      key={reservation._id} 
                      className="neuro-inset p-4 rounded-xl bg-white hover-lift transition-smooth"
                      style={{animationDelay: `${idx * 50}ms`}}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 mb-1">
                            {userName}
                          </p>
                          <p className="text-sm text-gray-600 flex items-center gap-2">
                            <Monitor size={14} />
                            {stationName} 
                            <span className="text-gray-400">•</span>
                            {reservation.start ? formatDate(reservation.start) : 'Sin fecha'}
                          </p>
                        </div>
                        <div className="text-right">
                          {getStatusBadge(reservation.status)}
                          <p className="text-xs text-gray-500 mt-2 flex items-center gap-1 justify-end">
                            <Clock size={12} />
                            {reservation.start ? formatTime(reservation.start) : '--:--'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Labs Overview */}
          <div className="card-glass p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
                  <FlaskConical className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Laboratorios</h3>
              </div>
              <button 
                onClick={() => navigate('/admin/labs')}
                className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-semibold transition-colors group"
              >
                <span>Ver todos</span>
                <ArrowLeft size={16} className="rotate-180 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="space-y-4">
              {labsWithStats.length === 0 ? (
                <div className="text-center py-12">
                  <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4">
                    <FlaskConical className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No hay laboratorios registrados</p>
                </div>
              ) : (
                labsWithStats.map((lab, idx) => (
                  <div 
                    key={lab._id} 
                    className="neuro p-5 rounded-xl bg-white hover-scale cursor-pointer transition-smooth group"
                    onClick={() => navigate(`/admin/labs/${lab._id}`)}
                    style={{animationDelay: `${idx * 50}ms`}}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-gray-900 text-lg group-hover:text-primary-600 transition-colors">
                        {lab.name}
                      </h4>
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        lab.activeCount > 0 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {lab.activeCount} activas
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-gray-600">
                      <span className="flex items-center gap-2 font-medium">
                        <Monitor className="w-4 h-4 text-blue-500" />
                        {lab.stationCount} estaciones
                      </span>
                      <span className="flex items-center gap-2 font-medium">
                        <Calendar className="w-4 h-4 text-purple-500" />
                        {lab.reservationCount} reservas
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card-glass p-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Acciones Rápidas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/admin/labs/new')}
              className="neuro p-6 rounded-xl text-left transition-smooth hover-scale group bg-white"
            >
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl mb-4 w-fit group-hover:scale-110 transition-transform shadow-lg">
                <FlaskConical className="w-6 h-6 text-white" />
              </div>
              <p className="font-bold text-gray-900 text-lg mb-1">Nuevo Laboratorio</p>
              <p className="text-sm text-gray-600">Crear laboratorio</p>
            </button>

            <button
              onClick={() => navigate('/admin/stations/new')}
              className="neuro p-6 rounded-xl text-left transition-smooth hover-scale group bg-white"
            >
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl mb-4 w-fit group-hover:scale-110 transition-transform shadow-lg">
                <Monitor className="w-6 h-6 text-white" />
              </div>
              <p className="font-bold text-gray-900 text-lg mb-1">Nueva Estación</p>
              <p className="text-sm text-gray-600">Agregar estación</p>
            </button>

            <button
              onClick={() => navigate('/admin/users')}
              className="neuro p-6 rounded-xl text-left transition-smooth hover-scale group bg-white"
            >
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl mb-4 w-fit group-hover:scale-110 transition-transform shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <p className="font-bold text-gray-900 text-lg mb-1">Gestionar Usuarios</p>
              <p className="text-sm text-gray-600">Ver usuarios</p>
            </button>

            <button
              onClick={() => navigate('/admin/reservations')}
              className="neuro p-6 rounded-xl text-left transition-smooth hover-scale group bg-white"
            >
              <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl mb-4 w-fit group-hover:scale-110 transition-transform shadow-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <p className="font-bold text-gray-900 text-lg mb-1">Ver Reportes</p>
              <p className="text-sm text-gray-600">Analytics</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

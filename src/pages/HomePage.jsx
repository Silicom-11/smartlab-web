import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { useAuthStore } from '../store/authStore';
import { labService } from '../services/labService';
import { reservationService } from '../services/reservationService';
import { 
  FlaskConical, Calendar, CheckCircle, Clock, ArrowRight, 
  TrendingUp, Activity, Zap, Sparkles, Eye, Award 
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export const HomePage = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [upcomingReservations, setUpcomingReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [labsResponse, reservationsResponse] = await Promise.all([
        labService.getAllLabs(),
        reservationService.getUserReservations(user.id, { status: 'booked' }),
      ]);

      setStats({
        totalLabs: labsResponse.labs?.length || 0,
        myReservations: reservationsResponse.reservations?.length || 0,
        completedToday: 0,
        hoursUsed: 0,
      });
      
      setUpcomingReservations(reservationsResponse.reservations?.slice(0, 3) || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleInfo = (role) => {
    const roles = {
      ADMIN: { label: 'Administrador', color: 'text-purple-700 bg-purple-100', icon: Award },
      TEACHER: { label: 'Profesor', color: 'text-blue-700 bg-blue-100', icon: FlaskConical },
      STUDENT: { label: 'Estudiante', color: 'text-green-700 bg-green-100', icon: Sparkles },
    };
    return roles[role] || roles.STUDENT;
  };

  const roleInfo = getRoleInfo(user?.role);
  const RoleIcon = roleInfo.icon;

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4 animate-pulse">
            <div className="spinner w-16 h-16 border-4 mx-auto"></div>
            <p className="text-gray-600 font-medium">Cargando dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8 animate-slide-in-up">
        {/* Welcome Header with Gradient */}
        <div className="card-glass p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-primary rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-secondary rounded-full blur-3xl opacity-20 translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-4xl font-bold text-gray-900">
                  ¡Bienvenido de vuelta, {user?.firstName}! 
                </h1>
                <span className="text-4xl animate-pulse">👋</span>
              </div>
              <p className="text-lg text-gray-600">
                Aquí está tu resumen de actividad en SmartLab
              </p>
            </div>
            
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${roleInfo.color} font-semibold transition-smooth hover-scale`}>
              <RoleIcon className="w-5 h-5" />
              {roleInfo.label}
            </div>
          </div>
        </div>

        {/* Stats Cards with Modern Design */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Labs */}
          <div className="card hover-lift transition-smooth group cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Laboratorios</p>
                <p className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  {stats?.totalLabs || 0}
                </p>
                <div className="flex items-center gap-1 text-xs text-primary-600 font-medium">
                  <Eye className="w-3 h-3" />
                  Disponibles
                </div>
              </div>
              <div className="p-3 bg-gradient-primary rounded-xl shadow-glow group-hover:scale-110 transition-transform">
                <FlaskConical className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* My Reservations */}
          <div className="card hover-lift transition-smooth group cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Mis Reservas</p>
                <p className="text-4xl font-bold bg-gradient-secondary bg-clip-text text-transparent">
                  {stats?.myReservations || 0}
                </p>
                <div className="flex items-center gap-1 text-xs text-secondary-600 font-medium">
                  <Calendar className="w-3 h-3" />
                  Pendientes
                </div>
              </div>
              <div className="p-3 bg-gradient-secondary rounded-xl shadow-glow-purple group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Status Active */}
          <div className="card hover-lift transition-smooth group cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Estado</p>
                <p className="text-4xl font-bold text-success-600">
                  Activo
                </p>
                <div className="flex items-center gap-1 text-xs text-success-600 font-medium">
                  <Activity className="w-3 h-3 animate-pulse" />
                  En línea
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-success-500 to-success-600 rounded-xl group-hover:scale-110 transition-transform">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Performance */}
          <div className="card hover-lift transition-smooth group cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Rendimiento</p>
                <p className="text-4xl font-bold bg-gradient-accent bg-clip-text text-transparent">
                  100%
                </p>
                <div className="flex items-center gap-1 text-xs text-accent-600 font-medium">
                  <TrendingUp className="w-3 h-3" />
                  Excelente
                </div>
              </div>
              <div className="p-3 bg-gradient-accent rounded-xl group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card-glass backdrop-blur-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Acciones Rápidas</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link to="/labs" className="group">
              <div className="neuro hover-lift transition-smooth p-6 flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-primary rounded-xl group-hover:scale-110 transition-transform">
                    <FlaskConical className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">Explorar Laboratorios</h3>
                    <p className="text-sm text-gray-600">Ver todos los laboratorios disponibles</p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-primary-600 group-hover:translate-x-2 transition-transform" />
              </div>
            </Link>

            <Link to="/my-reservations" className="group">
              <div className="neuro hover-lift transition-smooth p-6 flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-secondary rounded-xl group-hover:scale-110 transition-transform">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">Mis Reservas</h3>
                    <p className="text-sm text-gray-600">Gestiona tus reservaciones</p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-secondary-600 group-hover:translate-x-2 transition-transform" />
              </div>
            </Link>
          </div>
        </div>

        {/* Upcoming Reservations */}
        {upcomingReservations.length > 0 ? (
          <div className="card-glass backdrop-blur-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-secondary rounded-lg">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Próximas Reservas</h2>
              </div>
              <Link to="/my-reservations">
                <button className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 transition-smooth">
                  Ver todas
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
            
            <div className="space-y-3">
              {upcomingReservations.map((reservation, idx) => (
                <div 
                  key={reservation._id} 
                  className="card hover-lift group cursor-pointer"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="p-3 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl group-hover:scale-110 transition-transform">
                        <FlaskConical className="w-6 h-6 text-primary-700" />
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 text-lg">
                          {reservation.lab?.name || 'Laboratorio'}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {reservation.station?.name || 'Estación'} • {reservation.type === 'LAB' ? 'Laboratorio Completo' : 'Estación Individual'}
                        </p>
                        <div className="flex items-center gap-4 mt-2">
                          <div className="flex items-center gap-1 text-xs text-primary-700 font-medium px-2 py-1 bg-primary-50 rounded-full">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(reservation.start), 'dd MMM yyyy', { locale: es })}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-secondary-700 font-medium px-2 py-1 bg-secondary-50 rounded-full">
                            <Clock className="w-3 h-3" />
                            {format(new Date(reservation.start), 'HH:mm')} - {format(new Date(reservation.end), 'HH:mm')}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Link to={`/my-reservations`}>
                      <button className="btn-secondary flex items-center gap-2 group-hover:bg-primary-600 group-hover:text-white transition-all">
                        Ver Detalles
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card-glass text-center py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full mb-4">
              <Calendar className="w-10 h-10 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No tienes reservas pendientes</h3>
            <p className="text-gray-600 mb-6">Comienza explorando los laboratorios disponibles</p>
            <Link to="/labs">
              <button className="btn-primary flex items-center gap-2 mx-auto">
                <FlaskConical className="w-5 h-5" />
                Explorar Laboratorios
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
};

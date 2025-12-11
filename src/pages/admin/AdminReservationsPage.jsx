import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Search, Filter, Download, BarChart3, TrendingUp, ArrowLeft, Sparkles, Clock } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { Button } from '../../components/ui/Button';
import { reservationService } from '../../services/reservationService';
import { labService } from '../../services/labService';
import toast from 'react-hot-toast';
import { formatDate, formatTime } from '../../utils/dateUtils';

export default function AdminReservationsPage() {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [labs, setLabs] = useState([]);
  const [filteredReservations, setFilteredReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [labFilter, setLabFilter] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterReservations();
  }, [searchTerm, statusFilter, labFilter, reservations]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [reservationsRes, labsRes] = await Promise.all([
        reservationService.getAllReservations(),
        labService.getAllLabs()
      ]);

      const reservationsData = reservationsRes.reservations || reservationsRes.data || [];
      console.log('📊 Reservations data:', reservationsData);
      console.log('📊 First reservation sample:', reservationsData[0]);
      
      setReservations(reservationsData);
      setLabs(labsRes.labs || labsRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Error al cargar reservas');
    } finally {
      setLoading(false);
    }
  };

  const filterReservations = () => {
    let filtered = [...reservations];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(r =>
        r.user?.name?.toLowerCase().includes(term) ||
        r.station?.name?.toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter);
    }

    if (labFilter !== 'all') {
      filtered = filtered.filter(r => {
        const stationLabId = r.station?.lab?._id || r.station?.labId;
        return stationLabId === labFilter;
      });
    }

    setFilteredReservations(filtered);
  };

  const getStatusBadge = (status) => {
    const config = {
      booked: { bg: 'bg-yellow-500', label: 'Reservada' },
      checked_in: { bg: 'bg-green-500', label: 'En Uso' },
      finished: { bg: 'bg-gray-500', label: 'Finalizada' },
      cancelled: { bg: 'bg-red-500', label: 'Cancelada' },
      no_show: { bg: 'bg-orange-500', label: 'No asistió' },
      PENDING: { bg: 'bg-yellow-500', label: 'Pendiente' },
      ACTIVE: { bg: 'bg-green-500', label: 'Activa' },
      COMPLETED: { bg: 'bg-gray-500', label: 'Completada' },
      CANCELLED: { bg: 'bg-red-500', label: 'Cancelada' },
      EXPIRED: { bg: 'bg-orange-500', label: 'Expirada' }
    };

    const c = config[status] || config.PENDING;
    return <span className={`${c.bg} text-white px-3 py-1 rounded-full text-sm font-bold`}>{c.label}</span>;
  };

  const exportToCSV = () => {
    try {
      const headers = 'Usuario,Email,Estación,Laboratorio,Fecha,Inicio,Fin,Estado\n';
      const rows = filteredReservations.map(r => {
        // Usar la misma lógica defensiva que en la tabla
        const userName = r.user?.name || 
                       r.user?.firstName || 
                       r.userId?.name || 
                       r.userId?.firstName ||
                       'Usuario no disponible';
        const userEmail = r.user?.email || r.userId?.email || '';
        const stationName = r.station?.name || r.stationId?.name || 'Estación no disponible';
        const labName = r.station?.lab?.name || r.stationId?.lab?.name || r.lab?.name || '';
        const date = formatDate(r.startTime || r.start);
        const startTime = formatTime(r.startTime || r.start);
        const endTime = formatTime(r.endTime || r.end);
        const status = r.status || 'PENDING';
        
        // Escapar comas en los datos para el CSV
        return `"${userName}","${userEmail}","${stationName}","${labName}","${date}","${startTime}","${endTime}","${status}"`;
      }).join('\n');

      const csv = headers + rows;
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reservas_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success('CSV exportado exitosamente');
    } catch (error) {
      console.error('Error al exportar CSV:', error);
      toast.error('Error al exportar CSV');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="spinner w-16 h-16 border-4 mb-4"></div>
        <p className="text-lg font-semibold text-gray-600 animate-pulse">Cargando reservas...</p>
      </div>
    );
  }

  const stats = {
    total: reservations.length,
    active: reservations.filter(r => r.status === 'ACTIVE' || r.status === 'checked_in').length,
    pending: reservations.filter(r => r.status === 'PENDING' || r.status === 'booked').length,
    completed: reservations.filter(r => r.status === 'COMPLETED' || r.status === 'finished').length
  };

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
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-2xl shadow-glow">
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">Gestión de Reservas</h1>
                <p className="mt-1 text-gray-600 flex items-center gap-2">
                  <Sparkles size={16} className="text-cyan-600" />
                  Visualiza y administra todas las reservas del sistema
                </p>
              </div>
            </div>
            <button 
              onClick={exportToCSV}
              className="btn-secondary flex items-center gap-2 px-6 py-3"
            >
              <Download className="w-5 h-5" />
              Exportar CSV
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '100ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <Calendar className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '200ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Activas</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">{stats.active}</p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '300ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl shadow-lg">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Pendientes</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">{stats.pending}</p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '400ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg">
                <Calendar className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Completadas</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">{stats.completed}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card-glass p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por usuario o estación..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-12 w-full"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">Todos los estados</option>
              <option value="PENDING">Pendientes</option>
              <option value="ACTIVE">Activas</option>
              <option value="COMPLETED">Completadas</option>
              <option value="CANCELLED">Canceladas</option>
            </select>

            <select
              value={labFilter}
              onChange={(e) => setLabFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">Todos los laboratorios</option>
              {labs.map(lab => (
                <option key={lab._id} value={lab._id}>{lab.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Reservations Table */}
        <div className="card-glass overflow-hidden">
          {filteredReservations.length === 0 ? (
            <div className="text-center py-16">
              <div className="p-6 bg-cyan-100 rounded-full w-24 h-24 mx-auto mb-6">
                <Calendar className="w-12 h-12 text-cyan-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No hay reservas</h3>
              <p className="text-gray-600 text-lg">No se encontraron reservas con los filtros seleccionados</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-800 to-gray-900">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Usuario</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Estación</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Fecha</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Horario</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Estado</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredReservations.map((reservation, idx) => {
                    // Manejar diferentes estructuras de datos del usuario
                    const userName = reservation.user?.name || 
                                   reservation.user?.firstName || 
                                   reservation.userId?.name || 
                                   reservation.userId?.firstName ||
                                   'Usuario no disponible';
                    const userEmail = reservation.user?.email || 
                                    reservation.userId?.email || 
                                    '';
                    
                    // Manejar diferentes estructuras de datos de la estación
                    const stationName = reservation.station?.name || 
                                      reservation.stationId?.name || 
                                      'Estación no disponible';
                    const labName = reservation.station?.lab?.name || 
                                  reservation.stationId?.lab?.name ||
                                  reservation.lab?.name ||
                                  '';
                    
                    return (
                      <tr key={reservation._id} className="hover:bg-cyan-50 transition-colors animate-slide-in-up" style={{animationDelay: `${idx * 30}ms`}}>
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-900">{userName}</div>
                          <div className="text-sm text-gray-600 font-medium">{userEmail}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-900">{stationName}</div>
                          <div className="text-sm text-gray-600 font-medium">{labName}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 font-medium text-gray-700">
                            <Calendar size={16} className="text-blue-500" />
                            {formatDate(reservation.startTime || reservation.start)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 font-medium text-gray-700">
                            <Clock size={16} className="text-purple-500" />
                            {formatTime(reservation.startTime || reservation.start)} - {formatTime(reservation.endTime || reservation.end)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(reservation.status)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

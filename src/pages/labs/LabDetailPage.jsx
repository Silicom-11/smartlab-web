import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { Alert } from '../../components/ui/Alert';
import { labService } from '../../services/labService';
import { stationService } from '../../services/stationService';
import { getStationStatusBadge } from '../../utils/helpers';
import { 
  ArrowLeft, MapPin, Users, Monitor, CheckCircle, Clock, XCircle, 
  Calendar, Zap, Info, Sparkles, TrendingUp 
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export const LabDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lab, setLab] = useState(null);
  const [stations, setStations] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, free, reserved, occupied
  const [stationsReservations, setStationsReservations] = useState({}); // { stationId: [reservations] }

  useEffect(() => {
    fetchLabDetails();
  }, [id]);

  const fetchLabDetails = async () => {
    try {
      setLoading(true);
      const [labResponse, stationsResponse] = await Promise.all([
        labService.getLabById(id),
        stationService.getAllStations({ labId: id }),
      ]);

      const labData = labResponse.lab;
      const stationsData = stationsResponse.stations || [];

      // Calcular estadísticas desde las estaciones
      const calculatedStats = {
        freeStations: stationsData.filter(s => s.status === 'free').length,
        reservedStations: stationsData.filter(s => s.status === 'reserved').length,
        occupiedStations: stationsData.filter(s => s.status === 'occupied').length,
      };

      setLab(labData);
      setStations(stationsData);
      setStats(calculatedStats);

      // Cargar reservas activas para estaciones reservadas/ocupadas
      await fetchStationsReservations(stationsData);
    } catch (err) {
      setError('Error al cargar el laboratorio');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStationsReservations = async (stationsData) => {
    const reservationsMap = {};
    
    // Solo cargar reservas para estaciones que están reservadas u ocupadas
    const busyStations = stationsData.filter(
      s => s.status === 'reserved' || s.status === 'occupied'
    );

    try {
      const promises = busyStations.map(station =>
        stationService.getStationActiveReservations(station._id)
          .then(response => {
            reservationsMap[station._id] = response.reservations || [];
          })
          .catch(err => {
            console.error(`Error loading reservations for station ${station._id}:`, err);
            reservationsMap[station._id] = [];
          })
      );

      await Promise.all(promises);
      setStationsReservations(reservationsMap);
    } catch (err) {
      console.error('Error fetching stations reservations:', err);
    }
  };

  const filteredStations = stations.filter((station) => {
    if (filter === 'all') return true;
    return station.status === filter;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'free':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'reserved':
        return <Clock className="text-yellow-500" size={20} />;
      case 'occupied':
        return <XCircle className="text-red-500" size={20} />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="spinner w-16 h-16 border-4 mx-auto"></div>
            <p className="text-gray-600 font-medium animate-pulse">Cargando laboratorio...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!lab) {
    return (
      <Layout>
        <div className="card-glass p-8 text-center max-w-md mx-auto mt-20 animate-scale-in">
          <div className="w-16 h-16 bg-danger-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-danger-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Laboratorio no encontrado</h2>
          <p className="text-gray-600 mb-6">El laboratorio que buscas no existe o fue eliminado</p>
          <button onClick={() => navigate('/labs')} className="btn-primary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a Laboratorios
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 animate-slide-in-up">
        {/* Back Button */}
        <button 
          onClick={() => navigate('/labs')}
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors font-medium group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Volver a Laboratorios
        </button>

        {/* Lab Header */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lab Image & Info */}
          <div className="lg:col-span-2">
            <div className="card-glass overflow-hidden group">
              <div className="relative h-72 -m-6 mb-6 overflow-hidden">
                <img
                  src={lab.image || 'https://images.unsplash.com/photo-1581093458791-9d42e72e2c0f?w=800'}
                  alt={lab.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                
                {/* Floating Badge */}
                <div className="absolute top-4 right-4 glass px-4 py-2 rounded-full">
                  <span className="text-white font-semibold text-sm">{lab.code}</span>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">{lab.name}</h1>
                    <p className="text-gray-600 leading-relaxed">{lab.description}</p>
                  </div>
                </div>

                {/* Info Grid with Modern Design */}
                <div className="grid grid-cols-3 gap-4 mt-6">
                  <div className="neuro-inset p-4 rounded-xl group hover-scale transition-smooth cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <MapPin className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Ubicación</p>
                        <p className="font-bold text-gray-900">{lab.location}</p>
                      </div>
                    </div>
                  </div>

                  <div className="neuro-inset p-4 rounded-xl group hover-scale transition-smooth cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-secondary-100 rounded-lg">
                        <Users className="w-5 h-5 text-secondary-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Capacidad</p>
                        <p className="font-bold text-gray-900">{lab.capacity} personas</p>
                      </div>
                    </div>
                  </div>

                  <div className="neuro-inset p-4 rounded-xl group hover-scale transition-smooth cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-accent-100 rounded-lg">
                        <Monitor className="w-5 h-5 text-accent-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Estaciones</p>
                        <p className="font-bold text-gray-900">{stations.length} unidades</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div>
            <div className="card-glass sticky top-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-primary rounded-lg">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Estadísticas en Vivo</h2>
              </div>
              
              <div className="space-y-5">
                {/* Libres */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-success-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-semibold text-gray-700">Libres</span>
                    </div>
                    <span className="badge badge-success font-bold">{stats?.freeStations || 0}</span>
                  </div>
                  <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-success-500 to-success-600 h-3 rounded-full transition-all duration-500 shadow-glow relative overflow-hidden"
                      style={{ width: `${stations.length > 0 ? ((stats?.freeStations || 0) / stations.length) * 100 : 0}%` }}
                    >
                      <div className="absolute inset-0 animate-shimmer"></div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    {stations.length > 0 ? Math.round(((stats?.freeStations || 0) / stations.length) * 100) : 0}% disponible
                  </p>
                </div>

                {/* Reservadas */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-warning-500 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                      <span className="text-sm font-semibold text-gray-700">Reservadas</span>
                    </div>
                    <span className="badge badge-warning font-bold">{stats?.reservedStations || 0}</span>
                  </div>
                  <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-warning-500 to-warning-600 h-3 rounded-full transition-all duration-500 relative overflow-hidden"
                      style={{ width: `${stations.length > 0 ? ((stats?.reservedStations || 0) / stations.length) * 100 : 0}%` }}
                    >
                      <div className="absolute inset-0 animate-shimmer"></div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    {stations.length > 0 ? Math.round(((stats?.reservedStations || 0) / stations.length) * 100) : 0}% reservado
                  </p>
                </div>

                {/* Ocupadas */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-danger-500 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }}></div>
                      <span className="text-sm font-semibold text-gray-700">En uso</span>
                    </div>
                    <span className="badge badge-danger font-bold">{stats?.occupiedStations || 0}</span>
                  </div>
                  <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-danger-500 to-danger-600 h-3 rounded-full transition-all duration-500 relative overflow-hidden"
                      style={{ width: `${stations.length > 0 ? ((stats?.occupiedStations || 0) / stations.length) * 100 : 0}%` }}
                    >
                      <div className="absolute inset-0 animate-shimmer"></div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    {stations.length > 0 ? Math.round(((stats?.occupiedStations || 0) / stations.length) * 100) : 0}% ocupado
                  </p>
                </div>
              </div>

              {/* Info Footer */}
              <div className="mt-6 p-4 bg-primary-50 rounded-xl border border-primary-100">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-primary-800 leading-relaxed">
                    Las estadísticas se actualizan automáticamente cada vez que se realiza una reserva o check-in
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stations Section */}
        <div className="card-glass">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-accent rounded-lg">
                <Monitor className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Estaciones Disponibles</h2>
            </div>
            
            {/* Filter Buttons */}
            <div className="flex gap-2 mt-4 sm:mt-0 flex-wrap">
              <button
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filter === 'all' 
                    ? 'btn-primary' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                onClick={() => setFilter('all')}
              >
                Todas ({stations.length})
              </button>
              <button
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filter === 'free' 
                    ? 'bg-gradient-to-r from-success-500 to-success-600 text-white shadow-glow' 
                    : 'bg-success-100 text-success-700 hover:bg-success-200'
                }`}
                onClick={() => setFilter('free')}
              >
                Libres ({stats?.freeStations || 0})
              </button>
              <button
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filter === 'reserved' 
                    ? 'bg-gradient-to-r from-warning-500 to-warning-600 text-white' 
                    : 'bg-warning-100 text-warning-700 hover:bg-warning-200'
                }`}
                onClick={() => setFilter('reserved')}
              >
                Reservadas ({stats?.reservedStations || 0})
              </button>
              <button
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filter === 'occupied' 
                    ? 'bg-gradient-to-r from-danger-500 to-danger-600 text-white' 
                    : 'bg-danger-100 text-danger-700 hover:bg-danger-200'
                }`}
                onClick={() => setFilter('occupied')}
              >
                En Uso ({stats?.occupiedStations || 0})
              </button>
            </div>
          </div>
          
          {filteredStations.length === 0 ? (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mb-4">
                <Monitor className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No hay estaciones</h3>
              <p className="text-gray-600">No se encontraron estaciones con el filtro seleccionado</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredStations.map((station, idx) => {
                const statusBadge = getStationStatusBadge(station.status);
                const reservations = stationsReservations[station._id] || [];
                const hasReservations = reservations.length > 0;

                return (
                  <div
                    key={station._id}
                    className={`card hover-lift group relative overflow-hidden transition-smooth ${
                      station.status === 'free' ? 'border-2 border-success-200' :
                      station.status === 'reserved' ? 'border-2 border-warning-200' :
                      'border-2 border-danger-200'
                    }`}
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    {/* Status Indicator */}
                    <div className={`absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 rounded-full opacity-20 ${
                      station.status === 'free' ? 'bg-success-500' :
                      station.status === 'reserved' ? 'bg-warning-500' :
                      'bg-danger-500'
                    }`}></div>

                    {/* Header */}
                    <div className="flex items-start justify-between mb-4 relative z-10">
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-gray-900 group-hover:text-primary-700 transition-colors">
                          {station.name}
                        </h4>
                        <p className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded inline-block mt-1">
                          {station.code}
                        </p>
                      </div>
                      <div className={`p-2 rounded-lg ${
                        station.status === 'free' ? 'bg-success-100' :
                        station.status === 'reserved' ? 'bg-warning-100' :
                        'bg-danger-100'
                      }`}>
                        {getStatusIcon(station.status)}
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="mb-4">
                      <span className={`badge badge-${statusBadge.className.replace('badge-', '')} text-sm`}>
                        {statusBadge.label}
                      </span>
                    </div>

                    {/* Reservations Info */}
                    {hasReservations && (
                      <div className="mb-4 p-3 neuro-inset rounded-xl animate-slide-in-up">
                        <div className="flex items-center gap-2 mb-3">
                          <Calendar size={14} className="text-warning-600" />
                          <span className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                            Horarios Ocupados
                          </span>
                        </div>
                        <div className="space-y-2">
                          {reservations.map((res, idx) => {
                            const endDate = new Date(res.end);
                            const nextAvailable = new Date(endDate.getTime() + 15 * 60 * 1000);
                            
                            return (
                              <div key={idx} className="space-y-1 p-2 bg-white/50 rounded-lg">
                                <div className="flex items-center gap-2">
                                  <Clock size={12} className="text-warning-600" />
                                  <span className="text-xs font-semibold text-gray-900">
                                    {format(new Date(res.start), "HH:mm", { locale: es })} - {format(endDate, "HH:mm", { locale: es })}
                                  </span>
                                  {res.status === 'checked_in' && (
                                    <span className="badge badge-danger text-xs px-1.5 py-0.5">En uso</span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 text-xs text-success-600 font-medium ml-4">
                                  <Zap size={10} />
                                  Libre desde {format(nextAvailable, "HH:mm", { locale: es })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-xs text-primary-700 font-medium flex items-center gap-1">
                            <Info size={12} />
                            15 min de preparación entre reservas
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Specifications */}
                    {station.specifications && (
                      <div className="mb-4 space-y-2 p-3 bg-gradient-to-br from-primary-50 to-secondary-50 rounded-lg">
                        {station.specifications.processor && (
                          <div className="flex items-center gap-2 text-xs">
                            <Zap className="w-3 h-3 text-primary-600" />
                            <span className="text-gray-700">{station.specifications.processor}</span>
                          </div>
                        )}
                        {station.specifications.ram && (
                          <div className="flex items-center gap-2 text-xs">
                            <Monitor className="w-3 h-3 text-secondary-600" />
                            <span className="text-gray-700">{station.specifications.ram}</span>
                          </div>
                        )}
                        {station.specifications.storage && (
                          <div className="flex items-center gap-2 text-xs">
                            <Sparkles className="w-3 h-3 text-accent-600" />
                            <span className="text-gray-700">{station.specifications.storage}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* CTA Button */}
                    <button
                      className={`w-full font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 ${
                        station.status === 'free' 
                          ? 'btn-success group-hover:shadow-glow' 
                          : 'btn-primary'
                      }`}
                      onClick={() => navigate(`/reserve/${lab._id}/${station._id}`)}
                    >
                      <Monitor className="w-4 h-4" />
                      {station.status === 'free' ? 'Reservar Ahora' : 'Ver Disponibilidad'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Monitor, FlaskConical, Filter, Download, Upload as UploadIcon, ArrowLeft, Sparkles, Cpu, HardDrive } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { Modal } from '../../components/ui/Modal';
import { stationService } from '../../services/stationService';
import { labService } from '../../services/labService';
import toast from 'react-hot-toast';

export default function AdminStationsPage() {
  const navigate = useNavigate();
  const [stations, setStations] = useState([]);
  const [labs, setLabs] = useState([]);
  const [filteredStations, setFilteredStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLab, setSelectedLab] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, station: null });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterStations();
  }, [searchTerm, selectedLab, selectedStatus, stations]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [stationsRes, labsRes] = await Promise.all([
        stationService.getAllStations(),
        labService.getAllLabs()
      ]);

      setStations(stationsRes.stations || stationsRes.data || []);
      setLabs(labsRes.labs || labsRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Error al cargar estaciones');
    } finally {
      setLoading(false);
    }
  };

  const filterStations = () => {
    let filtered = [...stations];

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(station =>
        station.name.toLowerCase().includes(term) ||
        station.code?.toLowerCase().includes(term) ||
        station.specifications?.processor?.toLowerCase().includes(term)
      );
    }

    // Filter by lab
    if (selectedLab !== 'all') {
      filtered = filtered.filter(station => {
        const labId = station.lab?._id || station.labId;
        return labId === selectedLab;
      });
    }

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(station => station.status === selectedStatus);
    }

    setFilteredStations(filtered);
  };

  const handleDelete = async () => {
    if (!deleteModal.station) return;

    try {
      await stationService.deleteStation(deleteModal.station._id);
      toast.success('Estación eliminada exitosamente');
      setDeleteModal({ isOpen: false, station: null });
      loadData();
    } catch (error) {
      console.error('Error deleting station:', error);
      toast.error(error.response?.data?.message || 'Error al eliminar estación');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      free: { bg: 'bg-green-500', label: 'Disponible' },
      reserved: { bg: 'bg-yellow-500', label: 'Reservada' },
      occupied: { bg: 'bg-orange-500', label: 'Ocupada' },
      maintenance: { bg: 'bg-red-500', label: 'Mantenimiento' },
      inactive: { bg: 'bg-gray-500', label: 'Inactiva' }
    };

    const config = statusConfig[status] || { bg: 'bg-gray-500', label: status };
    return <span className={`${config.bg} text-white px-3 py-1 rounded-full text-sm font-bold`}>{config.label}</span>;
  };

  const getLabName = (station) => {
    if (station.lab?.name) return station.lab.name;
    const lab = labs.find(l => l._id === station.labId);
    return lab?.name || 'Sin asignar';
  };

  const exportToCSV = () => {
    const headers = ['Código,Nombre,Laboratorio,Estado,Procesador,RAM,Sistema Operativo\n'];
    const rows = filteredStations.map(s => {
      const lab = getLabName(s);
      const status = s.status || 'AVAILABLE';
      const processor = s.specifications?.processor || '';
      const ram = s.specifications?.ram || '';
      const os = s.specifications?.operatingSystem || '';
      return `${s.code},${s.name},${lab},${status},${processor},${ram},${os}`;
    }).join('\n');

    const csv = headers + rows;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `estaciones_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('CSV exportado exitosamente');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="spinner w-16 h-16 border-4 mb-4"></div>
        <p className="text-lg font-semibold text-gray-600 animate-pulse">Cargando estaciones...</p>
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
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-glow">
                <Monitor className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">Gestión de Estaciones</h1>
                <p className="mt-1 text-gray-600 flex items-center gap-2">
                  <Sparkles size={16} className="text-green-600" />
                  Administra las estaciones de trabajo
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={exportToCSV}
                className="btn-secondary flex items-center gap-2 px-4 py-2"
              >
                <Download className="w-5 h-5" />
                Exportar
              </button>
              <button 
                onClick={() => navigate('/admin/stations/new')} 
                className="btn-primary flex items-center gap-2 px-5 py-2"
              >
                <Plus className="w-5 h-5" />
                Nueva Estación
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '100ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
                <Monitor className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">{stations.length}</p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '200ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <Monitor className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Disponibles</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">
                  {stations.filter(s => s.status === 'free').length}
                </p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '300ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl shadow-lg">
                <Monitor className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Ocupadas</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">
                  {stations.filter(s => s.status === 'occupied' || s.status === 'reserved').length}
                </p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '400ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg">
                <Monitor className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Mantenimiento</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">
                  {stations.filter(s => s.status === 'maintenance').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card-glass p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nombre o código..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-12 w-full"
              />
            </div>

            {/* Lab Filter */}
            <div className="relative">
              <FlaskConical className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              <select
                value={selectedLab}
                onChange={(e) => setSelectedLab(e.target.value)}
                className="input-field pl-12 w-full"
              >
              <option value="all">Todos los laboratorios</option>
              {labs.map(lab => (
                <option key={lab._id} value={lab._id}>{lab.name}</option>
              ))}
            </select>
          </div>

            {/* Status Filter */}
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="input-field pl-12 w-full"
              >
                <option value="all">Todos los estados</option>
                <option value="free">Disponible</option>
                <option value="reserved">Reservada</option>
                <option value="occupied">Ocupada</option>
                <option value="maintenance">Mantenimiento</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stations Table */}
        {filteredStations.length === 0 ? (
          <div className="card-glass p-16">
            <div className="text-center">
              <div className="p-6 bg-green-100 rounded-full w-24 h-24 mx-auto mb-6">
                <Monitor className="w-12 h-12 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {searchTerm || selectedLab !== 'all' || selectedStatus !== 'all'
                  ? 'No se encontraron estaciones'
                  : 'No hay estaciones registradas'}
              </h3>
              <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                {searchTerm || selectedLab !== 'all' || selectedStatus !== 'all'
                  ? 'Intenta ajustar los filtros de búsqueda'
                  : 'Crea tu primera estación para comenzar'}
              </p>
              {!searchTerm && selectedLab === 'all' && selectedStatus === 'all' && (
                <button onClick={() => navigate('/admin/stations/new')} className="btn-primary px-6 py-3 text-lg">
                  <Plus className="w-5 h-5 mr-2 inline" />
                  Crear Estación
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="card-glass overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-800 to-gray-900">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">
                      Código
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">
                      Nombre
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">
                      Laboratorio
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">
                      Especificaciones
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredStations.map((station, idx) => (
                    <tr key={station._id} className="hover:bg-green-50 transition-colors animate-slide-in-up" style={{animationDelay: `${idx * 30}ms`}}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-sm font-bold text-gray-900 bg-gray-100 px-3 py-1 rounded-lg">
                          {station.code || station.name}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 rounded-lg">
                            <Monitor className="w-5 h-5 text-green-600" />
                          </div>
                          <span className="text-sm font-bold text-gray-900">{station.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <FlaskConical size={16} className="text-purple-500" />
                          <span className="text-sm font-medium text-gray-700">{getLabName(station)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700 space-y-1">
                          {station.specifications?.processor && (
                            <div className="flex items-center gap-2">
                              <Cpu size={14} className="text-blue-500" />
                              <span className="font-medium">{station.specifications.processor}</span>
                            </div>
                          )}
                          {station.specifications?.ram && (
                            <div className="flex items-center gap-2">
                              <HardDrive size={14} className="text-green-500" />
                              <span className="font-medium">{station.specifications.ram}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(station.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/admin/stations/edit/${station._id}`)}
                            className="px-3 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteModal({ isOpen: true, station })}
                            className="px-3 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        <Modal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, station: null })}
          title="Eliminar Estación"
          size="sm"
        >
          <div className="mb-6">
            <p className="text-gray-700 text-lg mb-4">
              ¿Estás seguro de que deseas eliminar la estación{' '}
              <span className="font-bold text-gray-900">{deleteModal.station?.name}</span>?
            </p>
            <p className="text-sm text-gray-500 font-medium">Esta acción no se puede deshacer.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDeleteModal({ isOpen: false, station: null })}
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors shadow-lg"
            >
              Eliminar
            </button>
          </div>
        </Modal>
      </div>
    </div>
  );
}

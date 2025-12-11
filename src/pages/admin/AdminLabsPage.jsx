import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Eye, FlaskConical, Monitor, MapPin, ArrowLeft, Sparkles } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { Modal } from '../../components/ui/Modal';
import { labService } from '../../services/labService';
import { stationService } from '../../services/stationService';
import toast from 'react-hot-toast';

export default function AdminLabsPage() {
  const navigate = useNavigate();
  const [labs, setLabs] = useState([]);
  const [filteredLabs, setFilteredLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, lab: null });
  const [stationCounts, setStationCounts] = useState({});

  useEffect(() => {
    loadLabs();
  }, []);

  useEffect(() => {
    filterLabs();
  }, [searchTerm, labs]);

  const loadLabs = async () => {
    try {
      setLoading(true);
      const [labsRes, stationsRes] = await Promise.all([
        labService.getAllLabs(),
        stationService.getAllStations()
      ]);

      const labsData = labsRes.labs || labsRes.data || [];
      const stationsData = stationsRes.stations || stationsRes.data || [];

      setLabs(labsData);

      // Contar estaciones por laboratorio
      const counts = {};
      stationsData.forEach(station => {
        const labId = station.lab?._id || station.labId;
        counts[labId] = (counts[labId] || 0) + 1;
      });
      setStationCounts(counts);

    } catch (error) {
      console.error('Error loading labs:', error);
      toast.error('Error al cargar laboratorios');
    } finally {
      setLoading(false);
    }
  };

  const filterLabs = () => {
    if (!searchTerm.trim()) {
      setFilteredLabs(labs);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = labs.filter(lab => 
      lab.name.toLowerCase().includes(term) ||
      lab.description?.toLowerCase().includes(term) ||
      lab.location?.toLowerCase().includes(term)
    );
    setFilteredLabs(filtered);
  };

  const handleDelete = async () => {
    if (!deleteModal.lab) return;

    try {
      const stationCount = stationCounts[deleteModal.lab._id] || 0;
      
      if (stationCount > 0) {
        toast.error(`No se puede eliminar. El laboratorio tiene ${stationCount} estaciones activas`);
        setDeleteModal({ isOpen: false, lab: null });
        return;
      }

      await labService.deleteLab(deleteModal.lab._id);
      toast.success('Laboratorio eliminado exitosamente');
      setDeleteModal({ isOpen: false, lab: null });
      loadLabs();
    } catch (error) {
      console.error('Error deleting lab:', error);
      toast.error(error.response?.data?.message || 'Error al eliminar laboratorio');
    }
  };

  const openDeleteModal = (lab) => {
    setDeleteModal({ isOpen: true, lab });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="spinner w-16 h-16 border-4 mb-4"></div>
        <p className="text-lg font-semibold text-gray-600 animate-pulse">Cargando laboratorios...</p>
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
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-glow">
                <FlaskConical className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">Gestión de Laboratorios</h1>
                <p className="mt-1 text-gray-600 flex items-center gap-2">
                  <Sparkles size={16} className="text-purple-600" />
                  Administra los laboratorios del sistema
                </p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/admin/labs/new')} 
              className="btn-primary flex items-center gap-2 px-6 py-3 text-lg"
            >
              <Plus className="w-6 h-6" />
              Nuevo Laboratorio
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="card-glass p-6 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, descripción o ubicación..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-12 w-full"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '100ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg">
                <FlaskConical className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total Laboratorios</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">{labs.length}</p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '200ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
                <Monitor className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total Estaciones</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">
                  {Object.values(stationCounts).reduce((a, b) => a + b, 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="card-glass p-6 hover-lift transition-smooth animate-slide-in-up" style={{animationDelay: '300ms'}}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <MapPin className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Resultados</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">{filteredLabs.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Labs Grid */}
        {filteredLabs.length === 0 ? (
          <div className="card-glass p-16">
            <div className="text-center">
              <div className="p-6 bg-purple-100 rounded-full w-24 h-24 mx-auto mb-6">
                <FlaskConical className="w-12 h-12 text-purple-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {searchTerm ? 'No se encontraron laboratorios' : 'No hay laboratorios registrados'}
              </h3>
              <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                {searchTerm 
                  ? 'Intenta con otros términos de búsqueda' 
                  : 'Crea tu primer laboratorio para comenzar'}
              </p>
              {!searchTerm && (
                <button onClick={() => navigate('/admin/labs/new')} className="btn-primary px-6 py-3 text-lg">
                  <Plus className="w-5 h-5 mr-2 inline" />
                  Crear Laboratorio
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLabs.map((lab, idx) => {
              const stationCount = stationCounts[lab._id] || 0;
              
              return (
                <div 
                  key={lab._id} 
                  className="card-glass overflow-hidden hover-lift transition-smooth animate-slide-in-up group"
                  style={{animationDelay: `${idx * 50}ms`}}
                >
                  {/* Image */}
                  <div className="h-48 bg-gradient-to-br from-purple-500 to-purple-700 relative overflow-hidden">
                    {lab.imageUrl ? (
                      <img 
                        src={lab.imageUrl} 
                        alt={lab.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FlaskConical className="w-20 h-20 text-white opacity-40 group-hover:scale-110 transition-transform" />
                      </div>
                    )}
                    <div className="absolute top-3 right-3">
                      <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                        lab.isActive 
                          ? 'bg-green-500 text-white shadow-lg' 
                          : 'bg-red-500 text-white shadow-lg'
                      }`}>
                        {lab.isActive ? 'Activo' : 'Inactivo'}
                      </div>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                      {lab.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {lab.description || 'Sin descripción'}
                    </p>

                    {/* Info */}
                    <div className="space-y-2 mb-5">
                      {lab.location && (
                        <div className="flex items-center gap-2 text-sm text-gray-700 font-medium">
                          <MapPin className="w-4 h-4 text-blue-500" />
                          <span>{lab.location}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm text-gray-700 font-medium">
                        <Monitor className="w-4 h-4 text-green-500" />
                        <span>{stationCount} estaciones</span>
                      </div>
                      {lab.capacity && (
                        <div className="flex items-center gap-2 text-sm text-gray-700 font-medium">
                          <span className="font-bold">Capacidad:</span>
                          <span>{lab.capacity} personas</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/labs/${lab._id}`)}
                        className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors text-sm flex items-center justify-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        Ver
                      </button>
                      <button
                        onClick={() => navigate(`/admin/labs/edit/${lab._id}`)}
                        className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors text-sm flex items-center justify-center gap-1"
                      >
                        <Edit2 className="w-4 h-4" />
                        Editar
                      </button>
                      <button
                        onClick={() => openDeleteModal(lab)}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors hover-scale"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Delete Modal */}
        <Modal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, lab: null })}
          title="Eliminar Laboratorio"
          size="sm"
        >
          <div className="mb-6">
            <p className="text-gray-700 text-lg mb-4">
              ¿Estás seguro de que deseas eliminar el laboratorio{' '}
              <span className="font-bold text-gray-900">{deleteModal.lab?.name}</span>?
            </p>
            {stationCounts[deleteModal.lab?._id] > 0 && (
              <div className="p-4 bg-red-50 border-2 border-red-300 rounded-xl">
                <p className="text-sm text-red-800 font-semibold">
                  ⚠️ Este laboratorio tiene {stationCounts[deleteModal.lab._id]} estaciones. 
                  Debes eliminarlas primero.
                </p>
              </div>
            )}
            <p className="text-sm text-gray-500 mt-4 font-medium">Esta acción no se puede deshacer.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDeleteModal({ isOpen: false, lab: null })}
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

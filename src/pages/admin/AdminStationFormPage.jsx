import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ArrowLeft, Monitor, Save, Zap } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { stationService } from '../../services/stationService';
import { labService } from '../../services/labService';
import toast from 'react-hot-toast';

const stationSchema = yup.object().shape({
  name: yup.string().required('El nombre es requerido').min(3, 'Mínimo 3 caracteres'),
  code: yup.string().required('El código es requerido'),
  labId: yup.string().required('Debes seleccionar un laboratorio'),
  status: yup.string().required('El estado es requerido'),
  processor: yup.string(),
  ram: yup.string(),
  storage: yup.string(),
  operatingSystem: yup.string(),
  graphics: yup.string(),
  monitor: yup.string(),
  additionalSoftware: yup.string()
});

export default function AdminStationFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(id);
  
  // Detectar si viene desde crear lab
  const preselectedLabId = searchParams.get('labId');
  const preselectedLabName = searchParams.get('labName');

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [labs, setLabs] = useState([]);
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkQuantity, setBulkQuantity] = useState(10);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    resolver: yupResolver(stationSchema),
    defaultValues: {
      name: '',
      code: '',
      labId: preselectedLabId || '',
      status: 'AVAILABLE',
      processor: '',
      ram: '',
      storage: '',
      operatingSystem: '',
      graphics: '',
      monitor: '',
      additionalSoftware: ''
    }
  });

  const status = watch('status');

  useEffect(() => {
    loadLabs();
    if (isEdit) {
      loadStation();
    }
  }, [id]);

  const loadLabs = async () => {
    try {
      const response = await labService.getAllLabs();
      setLabs(response.labs || response.data || []);
    } catch (error) {
      console.error('Error loading labs:', error);
      toast.error('Error al cargar laboratorios');
    }
  };

  const loadStation = async () => {
    try {
      setLoading(true);
      const response = await stationService.getStationById(id);
      const station = response.station || response.data;

      if (!station) {
        throw new Error('Estación no encontrada');
      }

      setValue('name', station.name);
      setValue('code', station.code || '');
      setValue('labId', station.lab?._id || station.labId || '');
      setValue('status', station.status || 'free');
      setValue('processor', station.specifications?.cpu || station.specifications?.processor || '');
      setValue('ram', station.specifications?.ram || '');
      setValue('storage', station.specifications?.storage || '');
      setValue('operatingSystem', station.specifications?.operatingSystem || '');
      setValue('graphics', station.specifications?.graphics || '');
      setValue('monitor', station.specifications?.monitor || '');
      setValue('additionalSoftware', station.specifications?.additionalSoftware || '');
    } catch (error) {
      console.error('Error loading station:', error);
      toast.error(error.message || 'Error al cargar estación');
      navigate('/admin/stations');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkCreate = async () => {
    if (!watch('labId')) {
      toast.error('Debes seleccionar un laboratorio primero');
      return;
    }

    const confirmed = window.confirm(
      `¿Deseas crear ${bulkQuantity} estaciones automáticamente?\n\n` +
      `Se generarán con códigos COMP-01, COMP-02, etc.`
    );

    if (!confirmed) return;

    try {
      setSubmitting(true);
      const labId = watch('labId');
      const selectedLab = labs.find(l => l._id === labId);
      const labPrefix = selectedLab?.name.split(' ')[0].toUpperCase().slice(0, 4) || 'COMP';

      console.log('🔧 Iniciando creación masiva:', {
        labId,
        labName: selectedLab?.name,
        prefix: labPrefix,
        quantity: bulkQuantity
      });

      let created = 0;
      let errors = 0;

      for (let i = 1; i <= bulkQuantity; i++) {
        try {
          const stationData = {
            name: `Estación ${i}`,
            code: `${labPrefix}-${String(i).padStart(2, '0')}`,
            labId: labId,
            status: 'free',
            specifications: {
              cpu: watch('processor') || 'Intel Core i5',
              ram: watch('ram') || '8GB',
              storage: watch('storage') || '256GB SSD',
              software: ['Windows 11']
            }
          };

          console.log(`📝 Creando estación ${i}/${bulkQuantity}:`, stationData);
          
          const response = await stationService.createStation(stationData);
          console.log(`✅ Estación ${i} creada:`, response);
          created++;
        } catch (err) {
          console.error(`❌ Error creando estación ${i}:`, err.response?.data || err.message);
          errors++;
        }
      }

      if (created > 0) {
        toast.success(`✅ ${created} estaciones creadas exitosamente${errors > 0 ? ` (${errors} errores)` : ''}`);
      } else {
        toast.error('No se pudo crear ninguna estación');
      }
      
      navigate('/admin/stations');
    } catch (error) {
      console.error('💥 Error general en creación masiva:', error);
      toast.error(error.response?.data?.message || 'Error al crear estaciones en masa');
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);

      const stationData = {
        name: data.name,
        code: data.code,
        labId: data.labId,
        status: data.status,
        specifications: {
          cpu: data.processor,
          ram: data.ram,
          storage: data.storage,
          software: data.operatingSystem ? [data.operatingSystem] : [],
          graphics: data.graphics,
          monitor: data.monitor
        }
      };

      if (isEdit) {
        await stationService.updateStation(id, stationData);
        toast.success('Estación actualizada exitosamente');
      } else {
        await stationService.createStation(stationData);
        toast.success('Estación creada exitosamente');
      }

      navigate('/admin/stations');
    } catch (error) {
      console.error('Error saving station:', error);
      toast.error(error.response?.data?.message || 'Error al guardar estación');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      AVAILABLE: 'bg-green-100 text-green-800 border-green-300',
      OCCUPIED: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      MAINTENANCE: 'bg-red-100 text-red-800 border-red-300',
      INACTIVE: 'bg-gray-100 text-gray-800 border-gray-300'
    };
    return colors[status] || colors.AVAILABLE;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/admin/stations')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Volver a estaciones
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {isEdit ? 'Editar Estación' : 'Nueva Estación'}
            </h1>
            <p className="mt-2 text-gray-600">
              {isEdit ? 'Actualiza la información de la estación' : 'Crea una nueva estación en el sistema'}
            </p>
            {preselectedLabName && (
              <p className="mt-1 text-sm text-primary-600 font-medium">
                📍 Laboratorio: {preselectedLabName}
              </p>
            )}
          </div>
          {!isEdit && (
            <Button
              type="button"
              variant={bulkMode ? 'primary' : 'outline'}
              onClick={() => setBulkMode(!bulkMode)}
              className="gap-2"
            >
              <Zap className="w-5 h-5" />
              {bulkMode ? 'Modo Individual' : 'Crear Múltiples'}
            </Button>
          )}
        </div>
      </div>

      {/* Bulk Creation Mode */}
      {!isEdit && bulkMode && (
        <Card className="p-6 mb-6 bg-primary-50 border-primary-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Zap className="text-primary-600" />
            Creación Masiva de Estaciones
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Genera múltiples estaciones automáticamente con la misma configuración base.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cantidad de Estaciones
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={bulkQuantity}
                onChange={(e) => setBulkQuantity(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Laboratorio *
              </label>
              {preselectedLabId ? (
                <div className="w-full px-3 py-2 border border-gray-200 bg-gray-50 rounded-lg text-gray-700 font-medium">
                  📍 {preselectedLabName || 'Laboratorio seleccionado'}
                </div>
              ) : (
                <select
                  {...register('labId')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Seleccionar laboratorio</option>
                  {labs.map((lab) => (
                    <option key={lab._id} value={lab._id}>
                      {lab.name} - {lab.location}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Vista previa:</p>
            <p className="text-xs text-gray-500">
              Se crearán estaciones con nombres: <strong>Estación 1</strong>, <strong>Estación 2</strong>, ..., <strong>Estación {bulkQuantity}</strong>
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Códigos: <strong>COMP-01</strong>, <strong>COMP-02</strong>, etc.
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            onClick={handleBulkCreate}
            disabled={submitting || !watch('labId')}
            className="w-full"
          >
            {submitting ? (
              <>
                <Spinner size="sm" className="mr-2" />
                Creando {bulkQuantity} estaciones...
              </>
            ) : (
              `Crear ${bulkQuantity} Estaciones`
            )}
          </Button>
        </Card>
      )}

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: bulkMode ? 'none' : 'block' }}>
        <div className="space-y-6">
          {/* Basic Info */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Básica</h3>
            
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre de la Estación *
                </label>
                <Input
                  {...register('name')}
                  placeholder="Ej: Estación 01"
                  error={errors.name?.message}
                />
              </div>

              {/* Code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Código *
                </label>
                <Input
                  {...register('code')}
                  placeholder="Ej: LAB1-PC01"
                  error={errors.code?.message}
                />
                <p className="mt-1 text-sm text-gray-500">Código único identificador de la estación</p>
              </div>

              {/* Lab */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Laboratorio *
                </label>
                <select
                  {...register('labId')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Seleccionar laboratorio</option>
                  {labs.map(lab => (
                    <option key={lab._id} value={lab._id}>{lab.name}</option>
                  ))}
                </select>
                {errors.labId && (
                  <p className="mt-1 text-sm text-red-600">{errors.labId.message}</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { value: 'AVAILABLE', label: 'Disponible' },
                    { value: 'OCCUPIED', label: 'Ocupada' },
                    { value: 'MAINTENANCE', label: 'Mantenimiento' },
                    { value: 'INACTIVE', label: 'Inactiva' }
                  ].map(({ value, label }) => (
                    <label
                      key={value}
                      className={`flex items-center justify-center px-4 py-3 border-2 rounded-lg cursor-pointer transition-all ${
                        status === value
                          ? getStatusColor(value) + ' font-medium'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        {...register('status')}
                        value={value}
                        className="hidden"
                      />
                      <span className="text-sm">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Specifications */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Especificaciones Técnicas</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Processor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Procesador
                </label>
                <Input
                  {...register('processor')}
                  placeholder="Ej: Intel Core i7-11700"
                />
              </div>

              {/* RAM */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Memoria RAM
                </label>
                <Input
                  {...register('ram')}
                  placeholder="Ej: 16GB DDR4"
                />
              </div>

              {/* Storage */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Almacenamiento
                </label>
                <Input
                  {...register('storage')}
                  placeholder="Ej: 512GB SSD NVMe"
                />
              </div>

              {/* Operating System */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sistema Operativo
                </label>
                <Input
                  {...register('operatingSystem')}
                  placeholder="Ej: Windows 11 Pro"
                />
              </div>

              {/* Graphics */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tarjeta Gráfica
                </label>
                <Input
                  {...register('graphics')}
                  placeholder="Ej: NVIDIA GeForce RTX 3060"
                />
              </div>

              {/* Monitor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monitor
                </label>
                <Input
                  {...register('monitor')}
                  placeholder="Ej: 24'' Full HD"
                />
              </div>
            </div>

            {/* Additional Software */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Software Adicional
              </label>
              <textarea
                {...register('additionalSoftware')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Ej: Visual Studio Code, IntelliJ IDEA, AutoCAD, Adobe Creative Suite..."
              />
            </div>
          </Card>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin/stations')}
              className="flex-1"
              disabled={submitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  {isEdit ? 'Actualizar' : 'Crear'} Estación
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

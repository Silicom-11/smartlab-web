import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ArrowLeft, Upload, X, FlaskConical } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { labService } from '../../services/labService';
import toast from 'react-hot-toast';

const labSchema = yup.object().shape({
  name: yup.string().required('El nombre es requerido').min(3, 'Mínimo 3 caracteres'),
  description: yup.string().required('La descripción es requerida').min(10, 'Mínimo 10 caracteres'),
  location: yup.string().required('La ubicación es requerida'),
  capacity: yup.number()
    .typeError('Debe ser un número')
    .required('La capacidad es requerida')
    .positive('Debe ser positivo')
    .integer('Debe ser un número entero'),
  image: yup.string().url('Debe ser una URL válida'),
  isActive: yup.boolean()
});

export default function AdminLabFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [imageFile, setImageFile] = useState(null);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    resolver: yupResolver(labSchema),
    defaultValues: {
      name: '',
      description: '',
      location: '',
      capacity: '',
      image: '',
      isActive: true
    }
  });

  const isActive = watch('isActive');
  const imageUrl = watch('image');

  useEffect(() => {
    if (isEdit) {
      loadLab();
    }
  }, [id]);

  const loadLab = async () => {
    try {
      setLoading(true);
      const response = await labService.getLabById(id);
      const lab = response.lab || response.data;

      if (!lab) {
        throw new Error('Laboratorio no encontrado');
      }

      setValue('name', lab.name);
      setValue('description', lab.description || '');
      setValue('location', lab.location || '');
      setValue('capacity', lab.capacity || '');
      setValue('image', lab.image || '');
      setValue('isActive', lab.active !== false);
      
      if (lab.image) {
        setImagePreview(lab.image);
      }
    } catch (error) {
      console.error('Error loading lab:', error);
      toast.error(error.message || 'Error al cargar laboratorio');
      navigate('/admin/labs');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      toast.error('Solo se permiten archivos de imagen');
      return;
    }

    // Validar tamaño (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('La imagen debe ser menor a 5MB');
      return;
    }

    setImageFile(file);

    // Preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);

      const labData = {
        name: data.name,
        description: data.description,
        location: data.location,
        capacity: data.capacity,
        active: data.isActive,
        image: data.image || 'https://images.unsplash.com/photo-1581093458791-9d42e72e2c0f?w=800&q=80'
      };

      if (isEdit) {
        await labService.updateLab(id, labData);
        toast.success('Laboratorio actualizado exitosamente');
        navigate('/admin/labs');
      } else {
        const response = await labService.createLab(labData);
        const newLabId = response.lab._id || response.lab.id;
        
        toast.success('Laboratorio creado exitosamente');
        
        // Preguntar si desea agregar estaciones
        const addStations = window.confirm(
          '¿Deseas agregar estaciones a este laboratorio ahora?\n\n' +
          'Puedes crear estaciones manualmente o generar varias automáticamente.'
        );
        
        if (addStations) {
          navigate(`/admin/stations/new?labId=${newLabId}&labName=${encodeURIComponent(data.name)}`);
        } else {
          navigate('/admin/labs');
        }
      }
    } catch (error) {
      console.error('Error saving lab:', error);
      toast.error(error.response?.data?.message || 'Error al guardar laboratorio');
    } finally {
      setSubmitting(false);
    }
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
          onClick={() => navigate('/admin/labs')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Volver a laboratorios
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEdit ? 'Editar Laboratorio' : 'Nuevo Laboratorio'}
        </h1>
        <p className="mt-2 text-gray-600">
          {isEdit ? 'Actualiza la información del laboratorio' : 'Crea un nuevo laboratorio en el sistema'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          {/* Image Upload */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary-600" />
              Imagen del Laboratorio
            </h3>
            
            {/* URL Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                URL de la Imagen
              </label>
              <Input
                {...register('image')}
                placeholder="https://images.unsplash.com/photo-..."
                error={errors.image?.message}
                onChange={(e) => {
                  setValue('image', e.target.value);
                  setImagePreview(e.target.value);
                }}
              />
              <p className="mt-1 text-xs text-gray-500">
                Puedes usar URLs de Unsplash, Cloudinary u otro servicio de imágenes
              </p>
            </div>

            {/* Preview */}
            {(imagePreview || imageUrl) && (
              <div className="relative">
                <img
                  src={imagePreview || imageUrl}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-lg shadow-sm"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1581093458791-9d42e72e2c0f?w=800&q=80';
                  }}
                />
              </div>
            )}
          </Card>

          {/* Basic Info */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Básica</h3>
            
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del Laboratorio *
                </label>
                <Input
                  {...register('name')}
                  placeholder="Ej: Laboratorio de Computación 1"
                  error={errors.name?.message}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción *
                </label>
                <textarea
                  {...register('description')}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Describe el laboratorio, equipamiento, características especiales..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ubicación *
                </label>
                <Input
                  {...register('location')}
                  placeholder="Ej: Edificio A - Piso 3"
                  error={errors.location?.message}
                />
              </div>

              {/* Capacity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacidad (personas) *
                </label>
                <Input
                  {...register('capacity')}
                  type="number"
                  placeholder="Ej: 30"
                  error={errors.capacity?.message}
                />
              </div>

              {/* Status */}
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <input
                  type="checkbox"
                  id="isActive"
                  {...register('isActive')}
                  className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
                />
                <label htmlFor="isActive" className="flex-1 cursor-pointer">
                  <span className="font-medium text-gray-900">Laboratorio Activo</span>
                  <p className="text-sm text-gray-600">
                    {isActive 
                      ? 'Los usuarios pueden ver y reservar estaciones en este laboratorio' 
                      : 'El laboratorio no estará visible para los usuarios'}
                  </p>
                </label>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin/labs')}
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
                  <FlaskConical className="w-5 h-5 mr-2" />
                  {isEdit ? 'Actualizar' : 'Crear'} Laboratorio
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

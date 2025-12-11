import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { Badge } from '../../components/ui/Badge';
import { labService } from '../../services/labService';
import { stationService } from '../../services/stationService';
import { reservationService } from '../../services/reservationService';
import { useAuthStore } from '../../store/authStore';
import { ArrowLeft, Calendar, Clock, FlaskConical, Monitor, Users, Zap, CheckCircle, AlertCircle, Sparkles, Info } from 'lucide-react';
import { format, addDays, setHours, setMinutes, isBefore, isAfter } from 'date-fns';
import { es } from 'date-fns/locale';
import toast from 'react-hot-toast';

// Generar horarios en bloques de 15 minutos (8:00 AM - 10:30 PM)
const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 8; hour <= 22; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      // No agregar slots después de 22:30
      if (hour === 22 && minute > 30) break;
      
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      const period = hour >= 12 ? 'p. m.' : 'a. m.';
      const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
      const displayTime = `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`;
      
      slots.push({ value: timeString, label: displayTime, hour, minute });
    }
  }
  return slots;
};

export const ReservationPage = () => {
  const { labId, stationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [lab, setLab] = useState(null);
  const [station, setStation] = useState(null);
  const [allStations, setAllStations] = useState([]);
  const [stationReservations, setStationReservations] = useState([]); // Reservas activas de la estación
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  // Tipo de reserva: 'station' o 'lab' (solo para profesores)
  const [reservationType, setReservationType] = useState('station');
  const isTeacher = user?.role === 'TEACHER';

  const [formData, setFormData] = useState({
    date: format(addDays(new Date(), 0), 'yyyy-MM-dd'),
    startTime: '08:00',
    duration: 1, // En horas: 1 o 2
    purpose: '',
  });

  const timeSlots = generateTimeSlots();

  useEffect(() => {
    fetchDetails();
  }, [labId, stationId]);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const [labResponse, stationsResponse] = await Promise.all([
        labService.getLabById(labId),
        stationService.getAllStations({ labId }),
      ]);

      setLab(labResponse.lab);
      setAllStations(stationsResponse.stations || []);

      if (stationId) {
        const stationResponse = await stationService.getStationById(stationId);
        setStation(stationResponse.station);

        // Cargar reservas activas de la estación para mostrar horarios ocupados
        try {
          const reservationsResponse = await stationService.getStationActiveReservations(stationId);
          setStationReservations(reservationsResponse.reservations || []);
        } catch (err) {
          console.error('Error loading station reservations:', err);
          setStationReservations([]);
        }

        // NO bloquear reserva si la estación está ocupada
        // El usuario puede reservar en otros horarios
      }
    } catch (err) {
      setError('Error al cargar los detalles');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError('');
  };

  const handleDurationChange = (hours) => {
    setFormData({ ...formData, duration: hours });
    setError('');
  };

  const calculateEndTime = () => {
    if (!formData.date || !formData.startTime) return null;
    
    const [hours, minutes] = formData.startTime.split(':').map(Number);
    const startDateTime = setMinutes(setHours(new Date(formData.date), hours), minutes);
    const endDateTime = new Date(startDateTime.getTime() + formData.duration * 60 * 60 * 1000);
    
    return format(endDateTime, 'HH:mm');
  };

  const validateReservation = () => {
    const [hours, minutes] = formData.startTime.split(':').map(Number);
    
    // Crear la fecha correctamente evitando problemas de zona horaria
    const [year, month, day] = formData.date.split('-').map(Number);
    const startDateTime = new Date(year, month - 1, day, hours, minutes, 0, 0);
    
    const endTime = calculateEndTime();
    const [endHours, endMinutes] = endTime.split(':').map(Number);
    const endDateTime = new Date(year, month - 1, day, endHours, endMinutes, 0, 0);
    
    const now = new Date();
    
    // Dar margen de 5 minutos para evitar problemas de segundos/milisegundos
    const minimumStartTime = new Date(now.getTime() - 5 * 60 * 1000);

    // Validar que la fecha/hora de inicio sea futura (con margen de 5 minutos)
    if (isBefore(startDateTime, minimumStartTime)) {
      return 'La fecha y hora de inicio deben ser futuras';
    }

    // Validar que la hora de fin no exceda las 10:30 PM
    const maxEndTime = new Date(year, month - 1, day, 22, 30, 0, 0);
    if (isAfter(endDateTime, maxEndTime)) {
      return 'La reserva no puede extenderse más allá de las 10:30 p. m.';
    }

    // Validar horario laboral (8:00 AM - 10:30 PM)
    if (hours < 8 || (hours === 22 && minutes > 30)) {
      return 'El horario debe estar entre 8:00 a. m. y 10:30 p. m.';
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validaciones
    const validationError = validateReservation();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!formData.purpose.trim()) {
      setError('Por favor, indica el propósito de la reserva');
      return;
    }

    try {
      setSubmitting(true);
      
      // Crear fechas correctamente evitando problemas de zona horaria
      const [hours, minutes] = formData.startTime.split(':').map(Number);
      const [year, month, day] = formData.date.split('-').map(Number);
      const startDateTime = new Date(year, month - 1, day, hours, minutes, 0, 0);
      const endDateTime = new Date(startDateTime.getTime() + formData.duration * 60 * 60 * 1000);

      if (reservationType === 'lab' && isTeacher) {
        // Reservar todo el laboratorio usando el endpoint de bulk
        const bulkData = {
          userId: user.id,
          labId,
          start: startDateTime.toISOString(),
          end: endDateTime.toISOString(),
          purpose: formData.purpose || 'Clase - Laboratorio completo',
        };

        const response = await reservationService.createBulkReservation(bulkData);
        
        toast.success(
          `¡Laboratorio reservado! ${response.summary.reservedStations}/${response.summary.totalStations} estaciones`,
          { duration: 5000 }
        );

        if (response.summary.conflictingStations > 0) {
          toast.info(
            `Nota: ${response.summary.conflictingStations} estaciones no pudieron reservarse por conflictos de horario`,
            { duration: 6000 }
          );
        }
      } else {
        // Reservar estación individual
        const reservationData = {
          userId: user.id,
          labId,
          stationId,
          start: startDateTime.toISOString(),
          end: endDateTime.toISOString(),
          purpose: formData.purpose,
        };

        await reservationService.createReservation(reservationData);
        toast.success('¡Reserva creada exitosamente!');
      }

      setSuccess(true);

      // Redirigir después de 1.5 segundos
      setTimeout(() => {
        navigate('/my-reservations');
      }, 1500);
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = errorData?.message || 'Error al crear la reserva';
      
      // Si hay horarios ocupados, mostrar mensaje más detallado
      if (errorData?.occupiedSlots && errorData.occupiedSlots.length > 0) {
        const slots = errorData.occupiedSlots.map(slot => `${slot.start} - ${slot.end}`).join(', ');
        errorMessage = `${errorMessage}\n\nHorarios ocupados: ${slots}`;
      }
      
      if (errorData?.hint) {
        errorMessage = `${errorMessage}\n\n💡 ${errorData.hint}`;
      }
      
      setError(errorMessage);
      toast.error(errorData?.message || 'Error al crear la reserva');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="spinner w-16 h-16 border-4 mb-4"></div>
          <p className="text-lg font-semibold text-gray-600 animate-pulse">Cargando información...</p>
        </div>
      </Layout>
    );
  }

  if (!lab || !station) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto mt-20">
          <div className="alert alert-danger">
            <AlertCircle className="w-6 h-6" />
            <span>No se pudo cargar la información</span>
          </div>
        </div>
      </Layout>
    );
  }

  if (success) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto mt-20">
          <div className="card-glass p-12 text-center animate-scale-in">
            <div className="w-20 h-20 bg-gradient-success rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">¡Reserva Confirmada!</h2>
            <p className="text-gray-600 mb-6">Redirigiendo a tus reservas...</p>
            <div className="spinner w-8 h-8 border-2 mx-auto"></div>
          </div>
        </div>
      </Layout>
    );
  }

  const endTime = calculateEndTime();
  const freeStationsCount = allStations.filter(s => s.status === 'free').length;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button & Header */}
        <div className="card-glass p-6">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => navigate(`/labs/${labId}`)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-smooth hover-scale"
            >
              <ArrowLeft size={24} className="text-gray-700" />
            </button>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-gradient-primary rounded-lg">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-gray-900">Nueva Reserva</h1>
              </div>
              <p className="text-gray-600 ml-14">Completa la información para reservar tu espacio</p>
            </div>
          </div>
        </div>

        {/* Reservation Type Selection (Only for Teachers) */}
        {isTeacher && (
          <div className="card-glass animate-slide-in-up">
            <div className="flex items-center gap-3 p-6 border-b border-gray-200">
              <div className="p-2 bg-gradient-secondary rounded-lg">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Tipo de Reserva</h2>
                <p className="text-sm text-gray-600">Solo disponible para profesores</p>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setReservationType('station')}
                  className={`neuro p-6 rounded-xl transition-smooth hover-lift ${
                    reservationType === 'station'
                      ? 'ring-4 ring-primary-200 bg-gradient-to-br from-primary-50 to-primary-100'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className={`p-3 rounded-lg mb-4 mx-auto w-fit ${
                    reservationType === 'station' 
                      ? 'bg-gradient-primary shadow-glow' 
                      : 'bg-gray-100'
                  }`}>
                    <Monitor className={`w-8 h-8 ${
                      reservationType === 'station' ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <p className="font-bold text-lg text-gray-900 mb-1">Estación Individual</p>
                  <p className="text-sm text-gray-600">Para uso personal o práctica</p>
                </button>
                <button
                  type="button"
                  onClick={() => setReservationType('lab')}
                  className={`neuro p-6 rounded-xl transition-smooth hover-lift ${
                    reservationType === 'lab'
                      ? 'ring-4 ring-secondary-200 bg-gradient-to-br from-secondary-50 to-secondary-100'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className={`p-3 rounded-lg mb-4 mx-auto w-fit ${
                    reservationType === 'lab' 
                      ? 'bg-gradient-secondary shadow-glow' 
                      : 'bg-gray-100'
                  }`}>
                    <FlaskConical className={`w-8 h-8 ${
                      reservationType === 'lab' ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <p className="font-bold text-lg text-gray-900 mb-1">Laboratorio Completo</p>
                  <p className="text-sm text-gray-600">
                    <span className="font-bold text-secondary-600">{freeStationsCount}</span> estaciones disponibles
                  </p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lab & Station Info */}
        <div className="card-glass animate-slide-in-up" style={{animationDelay: '100ms'}}>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="neuro-inset p-5 rounded-xl hover-scale transition-smooth">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg">
                    <FlaskConical className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-600 uppercase tracking-wide">Laboratorio</p>
                  </div>
                </div>
                <p className="font-bold text-xl text-gray-900 mb-1 ml-11">{lab.name}</p>
                <p className="text-sm text-gray-500 ml-11 flex items-center gap-1">
                  <Clock size={14} />
                  {lab.location}
                </p>
              </div>
              {reservationType === 'station' && station && (
                <div className="neuro-inset p-5 rounded-xl hover-scale transition-smooth">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gradient-success rounded-lg">
                      <Monitor className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-600 uppercase tracking-wide">Estación</p>
                    </div>
                  </div>
                  <p className="font-bold text-xl text-gray-900 mb-1 ml-11">{station.name}</p>
                  <p className="text-sm text-gray-500 ml-11 font-mono">{station.code}</p>
                </div>
              )}
              {reservationType === 'lab' && (
                <div className="neuro-inset p-5 rounded-xl hover-scale transition-smooth">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-600 uppercase tracking-wide">Tipo de Reserva</p>
                    </div>
                  </div>
                  <p className="font-bold text-xl text-gray-900 mb-1 ml-11">Laboratorio Completo</p>
                  <p className="text-sm text-gray-500 ml-11">
                    <span className="font-bold text-blue-600">{freeStationsCount}</span> estaciones libres
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reservation Form */}
        <div className="card-glass animate-slide-in-up" style={{animationDelay: '200ms'}}>
          <div className="flex items-center gap-3 p-6 border-b border-gray-200">
            <div className="p-2 bg-gradient-accent rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Detalles de la Reserva</h2>
          </div>
          
          <div className="p-6">
            {error && (
              <div className="alert alert-danger mb-6 animate-scale-in">
                <AlertCircle className="w-5 h-5" />
                <span className="whitespace-pre-wrap">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Date & Time Selection - Clean Professional Design */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-600 rounded-lg">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Fecha y Hora de Inicio</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Date Selection - Clean Card */}
                  <div className="neuro p-6 rounded-2xl space-y-4 hover-lift transition-smooth bg-white">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                        Fecha
                      </label>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar size={14} />
                        <span>Selecciona el día</span>
                      </div>
                    </div>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      min={format(new Date(), 'yyyy-MM-dd')}
                      className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-100 outline-none transition-all text-lg font-semibold text-gray-900"
                      required
                    />
                  </div>

                  {/* Time Selection - Clean Card */}
                  <div className="neuro p-6 rounded-2xl space-y-4 hover-lift transition-smooth bg-white">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                        Hora
                      </label>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock size={14} />
                        <span>8:00 AM - 10:30 PM</span>
                      </div>
                    </div>
                    <select
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-accent-500 focus:bg-white focus:ring-4 focus:ring-accent-100 outline-none transition-all text-lg font-semibold text-gray-900 cursor-pointer"
                      required
                    >
                      {timeSlots.map(slot => (
                        <option key={slot.value} value={slot.value}>
                          {slot.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Mostrar horarios ocupados si la estación tiene reservas */}
              {reservationType === 'station' && stationReservations.length > 0 && (
                <div className="neuro-inset p-5 rounded-xl bg-gradient-to-br from-warning-50 to-warning-100 border-2 border-warning-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-warning-500 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-white" />
                    </div>
                    <h4 className="font-bold text-warning-900 text-lg">
                      Horarios Ocupados en Esta Estación
                    </h4>
                  </div>
                  <div className="space-y-3">
                    {stationReservations.map((res, idx) => {
                      const startDate = new Date(res.start);
                      const endDate = new Date(res.end);
                      const isToday = format(startDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                      const nextAvailable = new Date(endDate.getTime() + 15 * 60 * 1000);
                      
                      return (
                        <div key={idx} className="card-glass p-4 space-y-3 hover-lift transition-smooth">
                          <div className="flex items-center justify-between flex-wrap gap-3">
                            <div className="flex items-center gap-3">
                              <div className="neuro-inset px-3 py-2 rounded-lg text-center">
                                <p className="text-xs font-semibold text-gray-600">
                                  {isToday ? 'HOY' : format(startDate, 'dd MMM', { locale: es }).toUpperCase()}
                                </p>
                                <p className="font-mono font-bold text-warning-700">
                                  {format(startDate, "HH:mm")} - {format(endDate, "HH:mm")}
                                </p>
                              </div>
                              {res.status === 'checked_in' && (
                                <span className="badge-danger text-xs px-3 py-1">
                                  🔴 En uso ahora
                                </span>
                              )}
                              {res.status === 'booked' && (
                                <span className="badge-warning text-xs px-3 py-1">
                                  🟡 Reservado
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 italic max-w-xs truncate">
                              "{res.purpose || 'Sin descripción'}"
                            </p>
                          </div>
                          <div className="neuro-inset px-3 py-2 rounded-lg bg-success-50 border border-success-200">
                            <p className="text-xs text-success-700 font-semibold flex items-center gap-2">
                              <CheckCircle size={14} />
                              Disponible desde las <span className="font-bold font-mono">{format(nextAvailable, "HH:mm")}</span>
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg mt-4">
                    <p className="text-sm text-blue-800 flex items-center gap-2">
                      <Info className="w-4 h-4 flex-shrink-0" />
                      <span>Se requiere <strong>15 minutos</strong> de preparación entre reservas</span>
                    </p>
                  </div>
                  <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-r-lg mt-3">
                    <p className="text-base font-semibold text-green-800 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 flex-shrink-0" />
                      <span>Puedes reservar en cualquier otro horario disponible</span>
                    </p>
                  </div>
                </div>
              )}

              {/* Duration Selection - Simplified Clean Design */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-600 rounded-lg">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Duración de la Reserva</h3>
                    <p className="text-sm text-gray-600">Elige 1 o 2 horas (máximo permitido)</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => handleDurationChange(1)}
                    className={`p-8 rounded-2xl transition-all duration-300 relative border-2 ${
                      formData.duration === 1
                        ? 'border-blue-500 shadow-xl bg-blue-600'
                        : 'border-gray-300 hover:border-blue-300 hover:shadow-lg bg-white'
                    }`}
                  >
                    <div className="text-center">
                      <div className={`text-6xl font-bold mb-3 ${
                        formData.duration === 1 ? 'text-white' : 'text-gray-900'
                      }`}>1h</div>
                      <p className={`text-base font-semibold ${
                        formData.duration === 1 ? 'text-blue-100' : 'text-gray-700'
                      }`}>Una hora</p>
                    </div>
                    {formData.duration === 1 && (
                      <div className="absolute top-4 right-4">
                        <CheckCircle className="w-7 h-7 text-white" />
                      </div>
                    )}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleDurationChange(2)}
                    className={`p-8 rounded-2xl transition-all duration-300 relative border-2 ${
                      formData.duration === 2
                        ? 'border-purple-500 shadow-xl bg-purple-600'
                        : 'border-gray-300 hover:border-purple-300 hover:shadow-lg bg-white'
                    }`}
                  >
                    <div className="text-center">
                      <div className={`text-6xl font-bold mb-3 ${
                        formData.duration === 2 ? 'text-white' : 'text-gray-900'
                      }`}>2h</div>
                      <p className={`text-base font-semibold ${
                        formData.duration === 2 ? 'text-purple-100' : 'text-gray-700'
                      }`}>Dos horas</p>
                    </div>
                    {formData.duration === 2 && (
                      <div className="absolute top-4 right-4">
                        <CheckCircle className="w-7 h-7 text-white" />
                      </div>
                    )}
                  </button>
                </div>
              </div>

              {/* Time Summary - Clean Minimal Design */}
              {endTime && (
                <div className="neuro p-8 rounded-2xl bg-white border-2 border-gray-200">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-600 rounded-xl">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Resumen de Horario</h3>
                      <p className="text-sm text-gray-600">Verifica tu franja de tiempo</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between gap-6">
                    {/* Start */}
                    <div className="flex-1 text-center p-6 bg-blue-50 rounded-xl border-2 border-blue-200">
                      <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2">Inicio</p>
                      <p className="text-3xl font-bold text-blue-600">
                        {timeSlots.find(s => s.value === formData.startTime)?.label}
                      </p>
                    </div>
                    
                    {/* Arrow */}
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-gray-600 text-2xl font-bold">→</span>
                      </div>
                    </div>
                    
                    {/* End */}
                    <div className="flex-1 text-center p-6 bg-purple-50 rounded-xl border-2 border-purple-200">
                      <p className="text-xs font-semibold text-purple-700 uppercase tracking-wider mb-2">Fin</p>
                      <p className="text-3xl font-bold text-purple-600">
                        {timeSlots.find(s => s.value === endTime)?.label || endTime}
                      </p>
                    </div>
                  </div>
                  
                  {/* Duration */}
                  <div className="mt-6 p-6 bg-gray-900 rounded-xl text-center">
                    <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Duración Total</p>
                    <p className="text-5xl font-bold text-white">{formData.duration} {formData.duration === 1 ? 'hora' : 'horas'}</p>
                  </div>
                </div>
              )}

              {/* Purpose - Clean Simple Design */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-600 rounded-lg">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Propósito de la Reserva *</h3>
                    <p className="text-sm text-gray-600">Describe brevemente tu actividad</p>
                  </div>
                </div>
                
                <div className="relative">
                  <textarea
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleChange}
                    rows={4}
                    maxLength={200}
                    placeholder="Ejemplo: Práctica de programación en Python, desarrollo de proyecto final, clase de algoritmos y estructuras de datos..."
                    className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-secondary-500 focus:bg-white focus:ring-4 focus:ring-secondary-100 outline-none transition-all resize-none text-base text-gray-900"
                    required
                  />
                  <div className="absolute bottom-4 right-4 px-3 py-1 bg-white rounded-lg border border-gray-200 shadow-sm">
                    <span className={`text-xs font-mono font-semibold ${
                      formData.purpose.length > 180 ? 'text-danger-600' : 'text-gray-600'
                    }`}>
                      {formData.purpose.length}/200
                    </span>
                  </div>
                </div>
              </div>

              {/* Station Specs - Clean Grid Design */}
              {reservationType === 'station' && station?.specifications && (
                <div className="neuro p-6 rounded-2xl bg-white">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-gray-700 rounded-xl">
                      <Monitor className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Especificaciones de la Estación</h3>
                      <p className="text-sm text-gray-600">Recursos técnicos disponibles</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {station.specifications.cpu && (
                      <div className="p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Procesador</p>
                        <p className="text-sm font-bold text-gray-900">{station.specifications.cpu}</p>
                      </div>
                    )}
                    {station.specifications.ram && (
                      <div className="p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Memoria RAM</p>
                        <p className="text-sm font-bold text-gray-900">{station.specifications.ram}</p>
                      </div>
                    )}
                    {station.specifications.storage && (
                      <div className="p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Almacenamiento</p>
                        <p className="text-sm font-bold text-gray-900">{station.specifications.storage}</p>
                      </div>
                    )}
                    {station.specifications.software && station.specifications.software.length > 0 && (
                      <div className="p-4 bg-gradient-to-br from-success-50 to-success-100 rounded-xl border-2 border-success-200 sm:col-span-2">
                        <p className="text-xs font-semibold text-success-700 uppercase mb-3">Software Instalado</p>
                        <div className="flex flex-wrap gap-2">
                          {station.specifications.software.map((sw, idx) => (
                            <span key={idx} className="px-3 py-1.5 bg-white text-success-700 rounded-lg text-xs font-semibold border border-success-300">
                              {sw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Lab Reservation Warning */}
              {reservationType === 'lab' && (
                <div className="alert alert-info">
                  <Info className="w-5 h-5" />
                  <span>Se reservarán todas las {freeStationsCount} estaciones disponibles en este laboratorio para ti y tus estudiantes.</span>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => navigate(`/labs/${labId}`)}
                  disabled={submitting}
                  className="btn-secondary flex-1 flex items-center justify-center gap-2"
                >
                  <ArrowLeft size={18} />
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <div className="spinner w-5 h-5 border-2"></div>
                      <span>Creando Reserva...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle size={18} />
                      <span>Confirmar Reserva</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

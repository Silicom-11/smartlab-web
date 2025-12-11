import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { reservationService } from '../../services/reservationService';
import { useAuthStore } from '../../store/authStore';
import { getReservationStatusBadge, getFullName } from '../../utils/helpers';
import { formatDateTime, formatDate, formatTime, canCheckIn } from '../../utils/dateUtils';
import { 
  Calendar, Clock, FlaskConical, Monitor, QrCode, LogIn, LogOut, 
  XCircle, Sparkles, CheckCircle, AlertCircle, Info
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export const MyReservationsPage = () => {
  const { user } = useAuthStore();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('all'); // all, booked, checked_in, finished
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await reservationService.getUserReservations(user.id);
      setReservations(response.reservations || []);
    } catch (err) {
      setError('Error al cargar las reservas');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredReservations = reservations.filter((res) => {
    if (filter === 'all') return true;
    if (filter === 'active') return res.status === 'booked' || res.status === 'checked_in';
    return res.status === filter;
  });

  const handleCheckIn = async (reservationId) => {
    try {
      await reservationService.checkIn(reservationId, 'manual');
      setSuccess('Check-in realizado correctamente');
      fetchReservations();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al hacer check-in');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleCheckOut = async (reservationId) => {
    try {
      await reservationService.checkOut(reservationId, 'manual');
      setSuccess('Check-out realizado correctamente');
      fetchReservations();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al hacer check-out');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleCancelReservation = async (reservationId) => {
    if (!window.confirm('¿Estás seguro de que deseas cancelar esta reserva?')) {
      return;
    }

    try {
      await reservationService.cancelReservation(reservationId);
      setSuccess('Reserva cancelada correctamente');
      fetchReservations();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cancelar la reserva');
      setTimeout(() => setError(''), 5000);
    }
  };

  const showQR = (reservation) => {
    setSelectedReservation(reservation);
    setShowQRModal(true);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="spinner w-16 h-16 border-4 mx-auto"></div>
            <p className="text-gray-600 font-medium animate-pulse">Cargando tus reservas...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8 animate-slide-in-up">
        {/* Header with Gradient */}
        <div className="card-glass p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-secondary rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-primary rounded-full blur-3xl opacity-20 translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-gradient-secondary rounded-xl shadow-glow-purple">
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">Mis Reservas</h1>
                <p className="text-gray-600 mt-1 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-500" />
                  Gestiona y controla todas tus reservas de laboratorio
                </p>
              </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
              <div className="neuro-inset p-4 rounded-xl">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Total</p>
                <p className="text-2xl font-bold text-gray-900">{reservations.length}</p>
              </div>
              <div className="neuro-inset p-4 rounded-xl">
                <p className="text-xs text-warning-600 font-medium uppercase tracking-wide mb-1">Pendientes</p>
                <p className="text-2xl font-bold text-warning-700">{reservations.filter((r) => r.status === 'booked').length}</p>
              </div>
              <div className="neuro-inset p-4 rounded-xl">
                <p className="text-xs text-success-600 font-medium uppercase tracking-wide mb-1">Activas</p>
                <p className="text-2xl font-bold text-success-700">{reservations.filter((r) => r.status === 'checked_in').length}</p>
              </div>
              <div className="neuro-inset p-4 rounded-xl">
                <p className="text-xs text-primary-600 font-medium uppercase tracking-wide mb-1">Completadas</p>
                <p className="text-2xl font-bold text-primary-700">{reservations.filter((r) => r.status === 'finished').length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="animate-slide-in-up">
            <Alert type="error" message={error} onClose={() => setError('')} />
          </div>
        )}
        {success && (
          <div className="animate-slide-in-up">
            <Alert type="success" message={success} onClose={() => setSuccess('')} />
          </div>
        )}

        {/* Filter Tabs */}
        <div className="card-glass p-2">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              className={`px-4 py-2.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                filter === 'all' 
                  ? 'btn-primary' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => setFilter('all')}
            >
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Todas ({reservations.length})
              </span>
            </button>
            <button
              className={`px-4 py-2.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                filter === 'booked' 
                  ? 'bg-gradient-to-r from-warning-500 to-warning-600 text-white' 
                  : 'bg-warning-100 text-warning-700 hover:bg-warning-200'
              }`}
              onClick={() => setFilter('booked')}
            >
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Pendientes ({reservations.filter((r) => r.status === 'booked').length})
              </span>
            </button>
            <button
              className={`px-4 py-2.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                filter === 'active' 
                  ? 'bg-gradient-to-r from-success-500 to-success-600 text-white shadow-glow' 
                  : 'bg-success-100 text-success-700 hover:bg-success-200'
              }`}
              onClick={() => setFilter('active')}
            >
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Activas ({reservations.filter((r) => r.status === 'booked' || r.status === 'checked_in').length})
              </span>
            </button>
            <button
              className={`px-4 py-2.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                filter === 'finished' 
                  ? 'bg-gradient-primary text-white' 
                  : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
              }`}
              onClick={() => setFilter('finished')}
            >
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Completadas ({reservations.filter((r) => r.status === 'finished').length})
              </span>
            </button>
          </div>
        </div>

        {/* Reservations List */}
        {filteredReservations.length === 0 ? (
          <div className="card-glass text-center py-16 animate-scale-in">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-secondary-100 to-primary-100 rounded-full mb-6">
              <Calendar className="w-12 h-12 text-secondary-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {filter === 'all' ? 'No tienes reservas' : `No tienes reservas ${filter === 'booked' ? 'pendientes' : filter === 'active' ? 'activas' : filter === 'finished' ? 'completadas' : ''}`}
            </h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all' 
                ? 'Explora los laboratorios y reserva una estación para empezar' 
                : 'No hay reservas en esta categoría'
              }
            </p>
            <button 
              onClick={() => window.location.href = '/labs'}
              className="btn-primary mx-auto flex items-center gap-2"
            >
              <FlaskConical className="w-5 h-5" />
              Explorar Laboratorios
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReservations.map((reservation, idx) => {
              const statusBadge = getReservationStatusBadge(reservation.status);
              const canDoCheckIn = canCheckIn(reservation);
              const isActive = reservation.status === 'checked_in';
              const isPending = reservation.status === 'booked';

              return (
                <div 
                  key={reservation._id}
                  className="card-glass hover-lift group transition-smooth relative overflow-hidden"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  {/* Status Indicator Bar */}
                  <div className={`absolute top-0 left-0 w-2 h-full ${
                    isPending ? 'bg-gradient-to-b from-warning-500 to-warning-600' :
                    isActive ? 'bg-gradient-to-b from-success-500 to-success-600' :
                    'bg-gradient-to-b from-primary-500 to-primary-600'
                  }`}></div>

                  <div className="p-6 pl-8">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                      {/* Reservation Info */}
                      <div className="flex-1">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-700 transition-colors">
                                {reservation.lab?.name || 'Laboratorio'}
                              </h3>
                              <span className={`badge badge-${statusBadge.className.replace('badge-', '')} text-sm`}>
                                {statusBadge.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                              <Monitor className="w-4 h-4" />
                              <span className="font-medium">{reservation.station?.name || 'Estación'}</span>
                              <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                                {reservation.station?.code}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <QrCode className="w-4 h-4 text-primary-600" />
                              <span className="text-sm text-gray-600">Código:</span>
                              <span className="font-mono font-bold text-primary-700 text-sm">
                                {reservation.reservationCode}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Date/Time Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                          <div className="neuro-inset p-3 rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <Calendar className="w-4 h-4 text-primary-600" />
                              <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Inicio</span>
                            </div>
                            <p className="font-semibold text-gray-900">{formatDateTime(reservation.start)}</p>
                          </div>
                          <div className="neuro-inset p-3 rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <Clock className="w-4 h-4 text-secondary-600" />
                              <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Fin</span>
                            </div>
                            <p className="font-semibold text-gray-900">{formatDateTime(reservation.end)}</p>
                          </div>
                        </div>

                        {/* Purpose */}
                        {reservation.purpose && (
                          <div className="p-4 bg-gradient-to-br from-primary-50 to-secondary-50 rounded-xl mb-4 border border-primary-100">
                            <div className="flex items-center gap-2 mb-2">
                              <Info className="w-4 h-4 text-primary-600" />
                              <p className="text-xs text-primary-700 font-bold uppercase tracking-wide">Propósito</p>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">{reservation.purpose}</p>
                          </div>
                        )}

                        {/* Check-in/out Times */}
                        <div className="flex flex-wrap gap-3">
                          {reservation.checkInTime && (
                            <div className="flex items-center gap-2 text-xs px-3 py-1.5 bg-success-100 rounded-full">
                              <CheckCircle className="w-3 h-3 text-success-600" />
                              <span className="text-success-700 font-medium">
                                Check-in: {formatDateTime(reservation.checkInTime)}
                              </span>
                            </div>
                          )}
                          {reservation.checkOutTime && (
                            <div className="flex items-center gap-2 text-xs px-3 py-1.5 bg-primary-100 rounded-full">
                              <CheckCircle className="w-3 h-3 text-primary-600" />
                              <span className="text-primary-700 font-medium">
                                Check-out: {formatDateTime(reservation.checkOutTime)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 lg:w-52">
                        {/* Show QR */}
                        {(isPending || isActive) && (
                          <button
                            onClick={() => showQR(reservation)}
                            className="btn-secondary flex items-center justify-center gap-2 hover:bg-primary-600 hover:text-white transition-all"
                          >
                            <QrCode className="w-4 h-4" />
                            Ver Código QR
                          </button>
                        )}

                        {/* Check-in */}
                        {isPending && canDoCheckIn && (
                          <button
                            onClick={() => handleCheckIn(reservation._id)}
                            className="btn-success flex items-center justify-center gap-2"
                          >
                            <LogIn className="w-4 h-4" />
                            Hacer Check-in
                          </button>
                        )}

                        {/* Check-in disabled */}
                        {isPending && !canDoCheckIn && (
                          <div className="p-3 bg-warning-50 border border-warning-200 rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <AlertCircle className="w-4 h-4 text-warning-600" />
                              <p className="text-xs font-semibold text-warning-700">Check-in no disponible</p>
                            </div>
                            <p className="text-xs text-warning-600">
                              Disponible 10 min antes del inicio
                            </p>
                          </div>
                        )}

                        {/* Check-out */}
                        {isActive && (
                          <button
                            onClick={() => handleCheckOut(reservation._id)}
                            className="btn-primary flex items-center justify-center gap-2"
                          >
                            <LogOut className="w-4 h-4" />
                            Hacer Check-out
                          </button>
                        )}

                        {/* Cancel */}
                        {(isPending || isActive) && (
                          <button
                            onClick={() => handleCancelReservation(reservation._id)}
                            className="btn-danger flex items-center justify-center gap-2"
                          >
                            <XCircle className="w-4 h-4" />
                            Cancelar Reserva
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      <Modal
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        title="Código QR de Reserva"
        size="sm"
      >
        {selectedReservation && (
          <div className="text-center">
            <div className="inline-block p-8 bg-white rounded-2xl shadow-xl border-4 border-primary-100 mb-6">
              <QRCodeSVG
                value={selectedReservation.qrCode || selectedReservation.reservationCode}
                size={256}
                level="H"
                includeMargin
                imageSettings={{
                  src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%232563eb'%3E%3Cpath d='M7 2h10v2H7V2zm0 18h10v2H7v-2zM4 7V4h3v3H4zm0 10v-3h3v3H4zm16 0v-3h3v3h-3zm0-10V4h3v3h-3z'/%3E%3C/svg%3E",
                  height: 32,
                  width: 32,
                  excavate: true,
                }}
              />
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-br from-primary-50 to-secondary-50 rounded-xl border border-primary-100">
                <p className="text-sm font-semibold text-gray-700 mb-2">Código de Reserva:</p>
                <p className="text-3xl font-mono font-bold bg-gradient-primary bg-clip-text text-transparent">
                  {selectedReservation.reservationCode}
                </p>
              </div>
              
              <div className="p-4 bg-accent-50 rounded-xl border border-accent-100">
                <div className="flex items-start gap-2">
                  <Info className="w-5 h-5 text-accent-600 flex-shrink-0 mt-0.5" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-accent-900 mb-1">¿Cómo usar el código QR?</p>
                    <p className="text-xs text-accent-700 leading-relaxed">
                      Presenta este código QR en el laboratorio para hacer check-in o check-out de manera rápida y segura.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

import { format, formatDistance, formatRelative, isAfter, isBefore, isWithinInterval, addMinutes, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export const formatDate = (date, formatStr = 'PPP') => {
  return format(new Date(date), formatStr, { locale: es });
};

export const formatTime = (date) => {
  return format(new Date(date), 'HH:mm', { locale: es });
};

export const formatDateTime = (date) => {
  return format(new Date(date), 'PPP HH:mm', { locale: es });
};

export const formatRelativeTime = (date) => {
  return formatRelative(new Date(date), new Date(), { locale: es });
};

export const formatDistanceToNow = (date) => {
  return formatDistance(new Date(date), new Date(), { addSuffix: true, locale: es });
};

export const isReservationActive = (reservation) => {
  const now = new Date();
  const start = parseISO(reservation.start);
  const end = parseISO(reservation.end);
  return isWithinInterval(now, { start, end });
};

export const canCheckIn = (reservation) => {
  const now = new Date();
  const start = parseISO(reservation.start);
  const checkInStart = addMinutes(start, -15);
  const checkInEnd = addMinutes(start, 15);
  return isWithinInterval(now, { start: checkInStart, end: checkInEnd });
};

export const isReservationUpcoming = (reservation) => {
  const now = new Date();
  const start = parseISO(reservation.start);
  return isAfter(start, now);
};

export const isReservationPast = (reservation) => {
  const now = new Date();
  const end = parseISO(reservation.end);
  return isBefore(end, now);
};

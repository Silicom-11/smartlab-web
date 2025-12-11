// Mapear estados de reserva a badges
export const getReservationStatusBadge = (status) => {
  const badges = {
    pending: {
      label: 'Pendiente',
      className: 'badge-warning',
    },
    active: {
      label: 'Activa',
      className: 'badge-success',
    },
    completed: {
      label: 'Completada',
      className: 'badge-info',
    },
    cancelled: {
      label: 'Cancelada',
      className: 'badge-danger',
    },
    'no-show': {
      label: 'No presentado',
      className: 'badge-danger',
    },
  };
  return badges[status] || badges.pending;
};

// Mapear estados de estación a badges
export const getStationStatusBadge = (status) => {
  const badges = {
    free: {
      label: 'Libre',
      className: 'badge-success',
    },
    reserved: {
      label: 'Reservada',
      className: 'badge-warning',
    },
    occupied: {
      label: 'Ocupada',
      className: 'badge-danger',
    },
  };
  return badges[status] || badges.free;
};

// Mapear roles a español
export const getRoleLabel = (role) => {
  const roles = {
    admin: 'Administrador',
    teacher: 'Profesor',
    student: 'Estudiante',
  };
  return roles[role] || role;
};

// Formatear nombre completo
export const getFullName = (user) => {
  if (user.name) return user.name;
  if (user.firstName && user.lastName) return `${user.firstName} ${user.lastName}`;
  return user.email || 'Usuario';
};

// Obtener iniciales
export const getInitials = (user) => {
  if (!user) return '??';
  
  // Si tiene name, usar las primeras letras de las palabras
  if (user.name) {
    const words = user.name.trim().split(' ');
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    return words[0].substring(0, 2).toUpperCase();
  }
  
  // Si tiene firstName y lastName
  if (user.firstName && user.lastName) {
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  }
  
  // Fallback: usar email
  if (user.email) {
    return user.email.substring(0, 2).toUpperCase();
  }
  
  return '??';
};

// Validar email
export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Validar password (mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 número)
export const isValidPassword = (password) => {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return regex.test(password);
};

// Generar color de avatar basado en nombre
export const getAvatarColor = (name) => {
  const colors = [
    'bg-red-500',
    'bg-orange-500',
    'bg-amber-500',
    'bg-yellow-500',
    'bg-lime-500',
    'bg-green-500',
    'bg-emerald-500',
    'bg-teal-500',
    'bg-cyan-500',
    'bg-sky-500',
    'bg-blue-500',
    'bg-indigo-500',
    'bg-violet-500',
    'bg-purple-500',
    'bg-fuchsia-500',
    'bg-pink-500',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

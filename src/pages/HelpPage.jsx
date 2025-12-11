import React, { useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { 
  BookOpen, Users, Calendar, Monitor, Settings, Shield, 
  CheckCircle, AlertCircle, Clock, MapPin, Search, Filter,
  Play, Pause, XCircle, Edit, Trash2, Plus, Download,
  ChevronRight, HelpCircle, Lightbulb, Zap, Target, Award,
  Video, Image, FileText, Code, Rocket, Star, TrendingUp,
  BarChart, PieChart, Activity, Bell, Mail, Lock, Eye,
  Database, Server, Wifi, Cpu, HardDrive, CloudDownload
} from 'lucide-react';

export default function HelpPage() {
  const [activeSection, setActiveSection] = useState('intro');
  const [activeRole, setActiveRole] = useState('student');

  const sections = [
    { id: 'intro', name: '¿Qué es SmartLab?', icon: Lightbulb },
    { id: 'student', name: 'Guía para Estudiantes', icon: Users },
    { id: 'teacher', name: 'Guía para Profesores', icon: Award },
    { id: 'admin', name: 'Guía para Administradores', icon: Shield },
    { id: 'features', name: 'Características', icon: Star },
    { id: 'faq', name: 'Preguntas Frecuentes', icon: HelpCircle },
  ];

  const studentSteps = [
    {
      title: '1. Crear tu Cuenta',
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      steps: [
        'Haz click en "Registrarse" en la página principal',
        'Completa tus datos: nombre, apellido, email y contraseña',
        'Acepta los términos y condiciones',
        'Verifica tu email (si está configurado)',
        '¡Listo! Ya puedes iniciar sesión'
      ]
    },
    {
      title: '2. Explorar Laboratorios',
      icon: MapPin,
      color: 'from-purple-500 to-purple-600',
      steps: [
        'Ve a la sección "Laboratorios" en el menú',
        'Explora todos los laboratorios disponibles',
        'Filtra por tipo o busca por nombre',
        'Haz click en un laboratorio para ver detalles',
        'Revisa las estaciones disponibles en tiempo real'
      ]
    },
    {
      title: '3. Hacer una Reserva',
      icon: Calendar,
      color: 'from-green-500 to-green-600',
      steps: [
        'Selecciona un laboratorio que te interese',
        'Elige la fecha que necesitas',
        'Selecciona el horario disponible',
        'Escoge una estación específica (o deja que el sistema elija)',
        'Confirma tu reserva',
        '¡Recibirás una notificación de confirmación!'
      ]
    },
    {
      title: '4. Gestionar tus Reservas',
      icon: Clock,
      color: 'from-orange-500 to-orange-600',
      steps: [
        'Ve a "Mis Reservas" en el menú principal',
        'Visualiza todas tus reservas: pendientes, activas y completadas',
        'Filtra por estado para encontrar lo que buscas',
        'Cancela reservas si es necesario (con tiempo de anticipación)',
        'Revisa el historial de tus reservas pasadas'
      ]
    },
    {
      title: '5. Tu Perfil',
      icon: Settings,
      color: 'from-cyan-500 to-cyan-600',
      steps: [
        'Accede a tu perfil desde el menú superior derecho',
        'Actualiza tu información personal',
        'Cambia tu contraseña cuando lo necesites',
        'Revisa estadísticas de uso',
        'Configura notificaciones (próximamente)'
      ]
    }
  ];

  const teacherSteps = [
    {
      title: 'Reservas de Laboratorio Completo',
      icon: Monitor,
      color: 'from-indigo-500 to-purple-600',
      steps: [
        'Como profesor, puedes reservar TODO un laboratorio',
        'Ve a "Laboratorios" y selecciona el que necesites',
        'Al hacer la reserva, selecciona "Laboratorio Completo"',
        'El sistema reservará todas las estaciones disponibles',
        'Si hay conflictos, solo se reservan las estaciones libres',
        'Perfecto para clases grupales y talleres'
      ]
    },
    {
      title: 'Ventajas del Rol Profesor',
      icon: Award,
      color: 'from-green-500 to-emerald-600',
      steps: [
        'Reserva hasta 8 horas continuas (estudiantes: 4 horas)',
        'Reserva múltiples estaciones simultáneamente',
        'Prioridad en el sistema de reservas',
        'Puedes bloquear un laboratorio entero para tu clase',
        'Gestiona el acceso de tus estudiantes',
        'Reportes especiales de uso de laboratorio'
      ]
    },
    {
      title: 'Gestión de Reservas Masivas',
      icon: Calendar,
      color: 'from-orange-500 to-red-600',
      steps: [
        'Todas tus reservas aparecen en "Mis Reservas"',
        'Las reservas masivas se marcan con [LAB COMPLETO]',
        'Puedes cancelarlas todas de una vez',
        'Sistema te notifica de conflictos al reservar',
        'Ver estadísticas de ocupación en tiempo real'
      ]
    }
  ];

  const adminSteps = [
    {
      title: 'Dashboard Administrativo',
      icon: BarChart,
      color: 'from-indigo-500 to-indigo-600',
      features: [
        'Vista general de estadísticas en tiempo real',
        'Total de usuarios, laboratorios, estaciones y reservas',
        'Gráficos de uso por laboratorio',
        'Reservas recientes y pendientes',
        'Análisis de ocupación y tendencias'
      ]
    },
    {
      title: 'Gestión de Usuarios',
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      features: [
        'Ver lista completa de usuarios registrados',
        'Filtrar por rol (estudiante, profesor, admin)',
        'Buscar usuarios por nombre o email',
        'Editar información de usuarios',
        'Activar/desactivar cuentas',
        'Asignar roles y permisos'
      ]
    },
    {
      title: 'Gestión de Laboratorios',
      icon: Monitor,
      color: 'from-purple-500 to-purple-600',
      features: [
        'Crear nuevos laboratorios con imágenes',
        'Editar información: nombre, ubicación, capacidad',
        'Configurar horarios de apertura/cierre',
        'Activar/desactivar laboratorios',
        'Ver estadísticas de uso por laboratorio',
        'Asignar imágenes representativas'
      ]
    },
    {
      title: 'Gestión de Estaciones',
      icon: Cpu,
      color: 'from-green-500 to-green-600',
      features: [
        'Crear estaciones individuales o en lote',
        'Especificaciones técnicas (RAM, procesador, etc)',
        'Asignar estaciones a laboratorios',
        'Cambiar estado: libre, reservado, en uso, mantenimiento',
        'Ver historial de uso por estación',
        'Programar mantenimientos'
      ]
    },
    {
      title: 'Gestión de Reservas',
      icon: Calendar,
      color: 'from-orange-500 to-orange-600',
      features: [
        'Ver todas las reservas del sistema',
        'Filtrar por estado, fecha, usuario o laboratorio',
        'Aprobar/rechazar reservas pendientes',
        'Cancelar reservas si es necesario',
        'Exportar datos a CSV/Excel',
        'Generar reportes personalizados'
      ]
    },
    {
      title: 'Reportes y Análisis',
      icon: TrendingUp,
      color: 'from-red-500 to-red-600',
      features: [
        'Dashboard con métricas clave',
        'Reportes de ocupación por periodo',
        'Análisis de laboratorios más usados',
        'Estadísticas de usuarios activos',
        'Exportación de datos para análisis externo',
        'Gráficos interactivos y visualizaciones'
      ]
    }
  ];

  const features = [
    {
      title: 'Sistema de Reservas en Tiempo Real',
      description: 'Reserva estaciones de laboratorio al instante con confirmación inmediata',
      icon: Zap,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50'
    },
    {
      title: 'Estadísticas en Vivo',
      description: 'Visualiza disponibilidad de estaciones en tiempo real con indicadores de estado',
      icon: Activity,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      title: 'Gestión Completa',
      description: 'Panel de administración robusto para gestionar usuarios, labs y reservas',
      icon: Database,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      title: 'Interfaz Moderna',
      description: 'Diseño limpio, intuitivo y responsivo que funciona en cualquier dispositivo',
      icon: Rocket,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
    {
      title: 'Filtros Avanzados',
      description: 'Encuentra laboratorios y reservas rápidamente con potentes filtros',
      icon: Filter,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50'
    },
    {
      title: 'Exportación de Datos',
      description: 'Descarga reportes en CSV para análisis externo y respaldos',
      icon: Download,
      color: 'text-orange-600',
      bg: 'bg-orange-50'
    }
  ];

  const faqs = [
    {
      q: '¿Cómo puedo reservar una estación?',
      a: 'Ve a "Laboratorios", selecciona el que necesitas, elige fecha y horario, y confirma. El sistema te asignará automáticamente una estación disponible o puedes elegir una específica.'
    },
    {
      q: '¿Puedo cancelar una reserva?',
      a: 'Sí, ve a "Mis Reservas", encuentra la reserva que quieres cancelar y haz click en el botón de cancelar. Te recomendamos hacerlo con anticipación para que otros puedan usar ese espacio.'
    },
    {
      q: '¿Cuántas reservas puedo hacer al mismo tiempo?',
      a: 'No hay límite de reservas activas, pero te recomendamos ser responsable y solo reservar los horarios que realmente vas a usar.'
    },
    {
      q: '¿Qué significan los estados de las estaciones?',
      a: 'Libre (verde): disponible para reservar. Reservado (amarillo): tiene una reserva próxima. En Uso (rojo): alguien la está usando ahora. Mantenimiento (gris): fuera de servicio temporalmente.'
    },
    {
      q: '¿Cómo sé si mi reserva fue exitosa?',
      a: 'Verás un mensaje de confirmación inmediatamente y tu reserva aparecerá en "Mis Reservas" con estado "Pendiente" o "Confirmada".'
    },
    {
      q: '¿Qué hago si olvidé mi contraseña?',
      a: 'Haz click en "¿Olvidaste tu contraseña?" en la página de login. Recibirás un email con instrucciones para resetearla.'
    },
    {
      q: '¿Los administradores pueden ver mis datos?',
      a: 'Los administradores solo pueden ver tu nombre, email y reservas para gestión del sistema. Tu contraseña está encriptada y nadie puede verla.'
    },
    {
      q: '¿Puedo reservar para otra persona?',
      a: 'No, cada usuario debe hacer sus propias reservas con su cuenta. Esto ayuda a mantener la trazabilidad y responsabilidad.'
    },
    {
      q: '¿Cómo funcionan las reservas de laboratorio completo para profesores?',
      a: 'Los profesores pueden reservar todas las estaciones de un laboratorio de una sola vez. Al hacer la reserva, selecciona "Laboratorio Completo" y el sistema automáticamente reservará todas las estaciones disponibles en ese horario. Si algunas estaciones tienen conflictos, solo se reservan las que estén libres.'
    },
    {
      q: '¿Cuál es la diferencia entre rol de estudiante y profesor?',
      a: 'Los estudiantes pueden reservar una estación a la vez y hasta 4 horas. Los profesores pueden reservar laboratorios completos (múltiples estaciones) y hasta 8 horas, ideal para clases y talleres grupales.'
    }
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50">
        {/* Hero Section */}
        <div className="relative overflow-hidden bg-gradient-to-r from-primary-600 via-purple-600 to-cyan-600 text-white">
          <div className="absolute inset-0 bg-grid-white/10"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/20"></div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center animate-slideInUp">
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-white/20 backdrop-blur-sm rounded-3xl">
                  <BookOpen className="w-16 h-16" />
                </div>
              </div>
              
              <h1 className="text-6xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-cyan-100">
                Centro de Ayuda
              </h1>
              
              <p className="text-2xl text-white/90 max-w-3xl mx-auto mb-8 font-light">
                Todo lo que necesitas saber para aprovechar al máximo <span className="font-bold">SmartLab</span>
              </p>
              
              <div className="flex flex-wrap justify-center gap-4">
                <div className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl border border-white/30">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    <span className="font-semibold">Rápido y Fácil</span>
                  </div>
                </div>
                <div className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl border border-white/30">
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    <span className="font-semibold">Paso a Paso</span>
                  </div>
                </div>
                <div className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl border border-white/30">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    <span className="font-semibold">Ejemplos Prácticos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex overflow-x-auto hide-scrollbar">
              {sections.map((section, index) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`
                      flex items-center gap-2 px-6 py-4 font-semibold whitespace-nowrap
                      transition-all duration-300 border-b-2 hover-scale
                      ${activeSection === section.id
                        ? 'border-primary-600 text-primary-600 bg-primary-50/50'
                        : 'border-transparent text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                      }
                    `}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <Icon className="w-5 h-5" />
                    {section.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          
          {/* Intro Section */}
          {activeSection === 'intro' && (
            <div className="space-y-8 animate-fadeIn">
              {/* What is SmartLab */}
              <div className="card-glass p-8 rounded-2xl">
                <div className="flex items-start gap-6">
                  <div className="p-4 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl shadow-glow">
                    <Lightbulb className="w-12 h-12 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-4xl font-black text-gray-900 mb-4">
                      ¿Qué es SmartLab?
                    </h2>
                    <p className="text-xl text-gray-700 leading-relaxed mb-6">
                      <strong>SmartLab</strong> es un sistema inteligente de gestión y reserva de laboratorios universitarios. 
                      Facilita el acceso a recursos tecnológicos permitiendo a estudiantes reservar estaciones de trabajo 
                      de manera rápida, organizada y eficiente.
                    </p>
                    
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <Users className="w-8 h-8 text-blue-600 mb-2" />
                        <h3 className="font-bold text-gray-900 mb-1">Para Estudiantes</h3>
                        <p className="text-sm text-gray-600">Reserva equipos fácilmente y gestiona tus horarios</p>
                      </div>
                      
                      <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                        <Shield className="w-8 h-8 text-purple-600 mb-2" />
                        <h3 className="font-bold text-gray-900 mb-1">Para Admins</h3>
                        <p className="text-sm text-gray-600">Control total sobre laboratorios y usuarios</p>
                      </div>
                      
                      <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                        <Activity className="w-8 h-8 text-green-600 mb-2" />
                        <h3 className="font-bold text-gray-900 mb-1">En Tiempo Real</h3>
                        <p className="text-sm text-gray-600">Ve disponibilidad instantánea de estaciones</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Features Grid */}
              <div>
                <h2 className="text-3xl font-black text-gray-900 mb-6 flex items-center gap-3">
                  <Star className="w-8 h-8 text-yellow-500" />
                  Características Principales
                </h2>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {features.map((feature, index) => {
                    const Icon = feature.icon;
                    return (
                      <div
                        key={index}
                        className="card-glass p-6 rounded-xl hover-scale cursor-pointer group"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <div className={`inline-flex p-3 ${feature.bg} rounded-xl mb-4 group-hover:scale-110 transition-transform`}>
                          <Icon className={`w-8 h-8 ${feature.color}`} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                        <p className="text-gray-600">{feature.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Student Guide */}
          {activeSection === 'student' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="text-center mb-12">
                <div className="inline-flex p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl shadow-glow mb-4">
                  <Users className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-5xl font-black text-gray-900 mb-4">
                  Guía para Estudiantes
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Aprende a usar SmartLab en 5 sencillos pasos. Desde crear tu cuenta hasta gestionar tus reservas.
                </p>
              </div>

              <div className="space-y-6">
                {studentSteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={index}
                      className="card-glass p-8 rounded-2xl hover-scale"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex items-start gap-6">
                        <div className={`p-4 bg-gradient-to-br ${step.color} rounded-2xl shadow-lg flex-shrink-0`}>
                          <Icon className="w-10 h-10 text-white" />
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="text-3xl font-black text-gray-900 mb-4">{step.title}</h3>
                          
                          <div className="space-y-3">
                            {step.steps.map((item, idx) => (
                              <div key={idx} className="flex items-start gap-3 group">
                                <div className="mt-1 p-1 bg-success-100 rounded-full group-hover:scale-110 transition-transform">
                                  <CheckCircle className="w-5 h-5 text-success-600" />
                                </div>
                                <p className="text-lg text-gray-700 flex-1">{item}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Tips */}
              <div className="card-glass p-8 rounded-2xl bg-gradient-to-r from-cyan-50 to-blue-50 border-2 border-cyan-200">
                <div className="flex items-start gap-4">
                  <Lightbulb className="w-8 h-8 text-cyan-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">💡 Consejos Rápidos</h3>
                    <ul className="space-y-2 text-gray-700">
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                        <span>Reserva con anticipación para asegurar tu estación preferida</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                        <span>Revisa las especificaciones técnicas de cada estación antes de reservar</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                        <span>Cancela reservas que no uses para que otros puedan aprovecharlas</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                        <span>Mantén actualizada tu información de perfil</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Teacher Guide */}
          {activeSection === 'teacher' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="text-center mb-12">
                <div className="inline-flex p-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl shadow-glow mb-4">
                  <Award className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-5xl font-black text-gray-900 mb-4">
                  Guía para Profesores
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Aprovecha las funcionalidades especiales diseñadas para facilitar la gestión de tus clases
                </p>
              </div>

              <div className="space-y-6">
                {teacherSteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={index}
                      className="card-glass p-8 rounded-2xl hover-scale"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex items-start gap-6">
                        <div className={`p-4 bg-gradient-to-br ${step.color} rounded-2xl shadow-lg flex-shrink-0`}>
                          <Icon className="w-10 h-10 text-white" />
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="text-3xl font-black text-gray-900 mb-4">{step.title}</h3>
                          
                          <div className="space-y-3">
                            {step.steps.map((item, idx) => (
                              <div key={idx} className="flex items-start gap-3 group">
                                <div className="mt-1 p-1 bg-success-100 rounded-full group-hover:scale-110 transition-transform">
                                  <CheckCircle className="w-5 h-5 text-success-600" />
                                </div>
                                <p className="text-lg text-gray-700 flex-1">{item}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Teacher Pro Tips */}
              <div className="card-glass p-8 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
                <div className="flex items-start gap-4">
                  <Rocket className="w-8 h-8 text-indigo-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">🚀 Tips Pro para Profesores</h3>
                    <ul className="space-y-2 text-gray-700">
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                        <span>Reserva el laboratorio con 1-2 días de anticipación para evitar conflictos</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                        <span>Si no todas las estaciones están disponibles, el sistema reserva las que estén libres</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                        <span>Puedes cancelar reservas masivas desde "Mis Reservas" con un solo click</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                        <span>Coordina con el administrador si necesitas acceso especial o equipamiento adicional</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Admin Guide */}
          {activeSection === 'admin' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="text-center mb-12">
                <div className="inline-flex p-4 bg-gradient-to-br from-purple-500 to-pink-600 rounded-3xl shadow-glow mb-4">
                  <Shield className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-5xl font-black text-gray-900 mb-4">
                  Guía para Administradores
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Domina todas las herramientas administrativas de SmartLab para gestionar tu institución eficientemente.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {adminSteps.map((section, index) => {
                  const Icon = section.icon;
                  return (
                    <div
                      key={index}
                      className="card-glass p-6 rounded-xl hover-scale"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className={`inline-flex p-3 bg-gradient-to-br ${section.color} rounded-xl mb-4 shadow-lg`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">{section.title}</h3>
                      
                      <ul className="space-y-2">
                        {section.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-gray-700">
                            <CheckCircle className="w-5 h-5 text-success-600 flex-shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              {/* Admin Best Practices */}
              <div className="card-glass p-8 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200">
                <div className="flex items-start gap-4">
                  <Award className="w-8 h-8 text-purple-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">🏆 Mejores Prácticas</h3>
                    <ul className="space-y-2 text-gray-700">
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <span>Revisa el dashboard diariamente para detectar patrones de uso</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <span>Mantén actualizadas las imágenes y descripciones de laboratorios</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <span>Exporta reportes semanalmente para análisis de tendencias</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <span>Programa mantenimientos preventivos en horarios de baja demanda</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <span>Responde rápidamente a las solicitudes de los usuarios</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Features Section */}
          {activeSection === 'features' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="text-center mb-12">
                <div className="inline-flex p-4 bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl shadow-glow mb-4">
                  <Star className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-5xl font-black text-gray-900 mb-4">
                  Características Destacadas
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Descubre todo lo que SmartLab puede hacer por ti
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <div
                      key={index}
                      className="card-glass p-8 rounded-xl hover-scale group cursor-pointer"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className={`inline-flex p-4 ${feature.bg} rounded-2xl mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                        <Icon className={`w-10 h-10 ${feature.color}`} />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                      <p className="text-gray-600 text-lg leading-relaxed">{feature.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* FAQ Section */}
          {activeSection === 'faq' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="text-center mb-12">
                <div className="inline-flex p-4 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl shadow-glow mb-4">
                  <HelpCircle className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-5xl font-black text-gray-900 mb-4">
                  Preguntas Frecuentes
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Encuentra respuestas rápidas a las dudas más comunes
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {faqs.map((faq, index) => (
                  <div
                    key={index}
                    className="card-glass p-6 rounded-xl hover-scale"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-orange-100 rounded-lg flex-shrink-0">
                        <HelpCircle className="w-6 h-6 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">{faq.q}</h3>
                        <p className="text-gray-600 leading-relaxed">{faq.a}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Contact Support */}
              <div className="card-glass p-8 rounded-2xl bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200">
                <div className="text-center">
                  <Mail className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">¿Necesitas más ayuda?</h3>
                  <p className="text-gray-600 mb-6">
                    Si no encontraste la respuesta que buscabas, nuestro equipo está aquí para ayudarte
                  </p>
                  <div className="flex flex-wrap justify-center gap-4">
                    <a
                      href="mailto:soporte@smartlab.edu"
                      className="btn-primary inline-flex items-center gap-2"
                    >
                      <Mail className="w-5 h-5" />
                      Contactar Soporte
                    </a>
                    <button className="btn-secondary inline-flex items-center gap-2">
                      <Video className="w-5 h-5" />
                      Ver Tutoriales en Video
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer CTA */}
        <div className="bg-gradient-to-r from-primary-600 via-purple-600 to-cyan-600 text-white py-16 mt-20">
          <div className="max-w-4xl mx-auto text-center px-4">
            <Rocket className="w-16 h-16 mx-auto mb-6 animate-bounce" />
            <h2 className="text-4xl font-black mb-4">¡Listo para Comenzar!</h2>
            <p className="text-xl text-white/90 mb-8">
              Ahora que conoces SmartLab, es hora de aprovecharlo al máximo
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="/labs" className="px-8 py-4 bg-white text-primary-600 rounded-xl font-bold hover:scale-105 transition-transform shadow-lg">
                Explorar Laboratorios
              </a>
              <a href="/profile" className="px-8 py-4 bg-white/20 backdrop-blur-sm border-2 border-white text-white rounded-xl font-bold hover:scale-105 transition-transform">
                Ver Mi Perfil
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

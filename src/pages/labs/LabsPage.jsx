import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { labService } from '../../services/labService';
import { FlaskConical, MapPin, Users, Monitor, Search, ArrowRight, Sparkles } from 'lucide-react';

export const LabsPage = () => {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLabs();
  }, []);

  const fetchLabs = async () => {
    try {
      const response = await labService.getAllLabs();
      setLabs(response.labs || []);
    } catch (error) {
      console.error('Error fetching labs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredLabs = labs.filter((lab) =>
    lab.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lab.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="spinner w-16 h-16 border-4 mx-auto"></div>
            <p className="text-gray-600 font-medium animate-pulse">Cargando laboratorios...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8 animate-slide-in-up">
        {/* Header with Gradient Background */}
        <div className="card-glass p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-primary rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-accent rounded-full blur-3xl opacity-20 translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-gradient-primary rounded-xl shadow-glow">
                <FlaskConical className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">Laboratorios</h1>
                <p className="text-gray-600 mt-1 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-500" />
                  Explora y reserva estaciones en nuestros laboratorios
                </p>
              </div>
            </div>
            
            {/* Stats Badge */}
            <div className="flex items-center gap-4 mt-6">
              <div className="badge badge-info">
                <FlaskConical className="w-4 h-4" />
                {filteredLabs.length} Laboratorios Disponibles
              </div>
              {searchTerm && (
                <div className="badge badge-purple">
                  <Search className="w-4 h-4" />
                  Filtrado: {filteredLabs.length} resultados
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Search Bar with Enhanced Design */}
        <div className="card-glass p-2">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-primary rounded-xl opacity-0 group-focus-within:opacity-100 blur transition-opacity"></div>
            <div className="relative flex items-center">
              <Search className="absolute left-4 text-gray-400 group-focus-within:text-primary-600 transition-colors z-10" size={20} />
              <input
                type="text"
                placeholder="Buscar por nombre o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-12 pr-4 relative z-10 bg-white/80 backdrop-blur-sm"
              />
            </div>
          </div>
        </div>

        {/* Labs Grid with Enhanced Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLabs.map((lab, idx) => (
            <div 
              key={lab._id} 
              className="card-glass hover-lift group cursor-pointer transition-smooth relative overflow-hidden"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              {/* Gradient Overlay on Hover */}
              <div className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-5 transition-opacity rounded-xl"></div>
              
              {lab.image && (
                <div className="relative overflow-hidden rounded-t-xl -mt-6 -mx-6 mb-4">
                  <img
                    src={lab.image}
                    alt={lab.name}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
              )}
              
              <div className="relative z-10 p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-700 transition-colors">
                      {lab.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-mono text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                        {lab.code}
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-gradient-primary rounded-xl shadow-glow group-hover:scale-110 transition-transform">
                    <FlaskConical className="w-6 h-6 text-white" />
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
                  {lab.description}
                </p>

                {/* Info Grid */}
                <div className="space-y-3 mb-5">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 bg-primary-50 rounded-lg">
                      <MapPin className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">Ubicación</p>
                      <p className="font-medium text-gray-900">{lab.location}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm p-2 bg-gradient-to-br from-secondary-50 to-secondary-100 rounded-lg">
                      <Users className="w-4 h-4 text-secondary-600" />
                      <div>
                        <p className="text-xs text-secondary-600">Capacidad</p>
                        <p className="font-bold text-secondary-700">{lab.capacity}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm p-2 bg-gradient-to-br from-accent-50 to-accent-100 rounded-lg">
                      <Monitor className="w-4 h-4 text-accent-600" />
                      <div>
                        <p className="text-xs text-accent-600">Estaciones</p>
                        <p className="font-bold text-accent-700">{lab.totalStations}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTA Button */}
                <Link to={`/labs/${lab._id}`}>
                  <button className="btn-primary w-full flex items-center justify-center gap-2 group-hover:shadow-glow">
                    <span>Ver Detalles</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {filteredLabs.length === 0 && (
          <div className="card-glass text-center py-16 animate-scale-in">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full mb-6">
              <FlaskConical className="w-12 h-12 text-primary-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {searchTerm ? 'No se encontraron resultados' : 'No hay laboratorios disponibles'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm 
                ? `No hay laboratorios que coincidan con "${searchTerm}"`
                : 'Actualmente no hay laboratorios registrados en el sistema'
              }
            </p>
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="btn-secondary mx-auto"
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

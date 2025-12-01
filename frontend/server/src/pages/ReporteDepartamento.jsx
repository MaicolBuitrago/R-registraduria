import React, { useState, useEffect } from 'react';
import { personasAPI } from '../services/api';
import './ReporteDepartamento.css';

const ReporteDepartamento = () => {
  const [departamentos, setDepartamentos] = useState([]);
  const [estadisticas, setEstadisticas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDepartamento, setSelectedDepartamento] = useState('');
  const [detallePersonas, setDetallePersonas] = useState([]);
  const [showDetalle, setShowDetalle] = useState(false);

  // Cargar departamentos
  useEffect(() => {
    loadDepartamentos();
  }, []);

  // Cargar estadísticas cuando se selecciona un departamento
  useEffect(() => {
    if (selectedDepartamento) {
      loadEstadisticasDepartamento(selectedDepartamento);
    }
  }, [selectedDepartamento]);

  const loadDepartamentos = async () => {
    try {
      setLoading(true);
      // Primero obtenemos todos los países
      const paisesResponse = await personasAPI.getPaises();
      const colombia = paisesResponse.data.find(p => p.nombre === 'Colombia');
      
      if (colombia) {
        // Obtenemos departamentos de Colombia
        const deptosResponse = await personasAPI.getDepartamentos(colombia.id_pais);
        setDepartamentos(deptosResponse.data || []);
      }
      
      // Cargar estadísticas generales
      await loadEstadisticasGenerales();
    } catch (error) {
      console.error('Error cargando departamentos:', error);
      setError('Error al cargar los departamentos');
    } finally {
      setLoading(false);
    }
  };

  const loadEstadisticasGenerales = async () => {
    try {
      const personasResponse = await personasAPI.getPersonas();
      const personas = personasResponse.data || [];
      
      // Agrupar personas por departamento de nacimiento
      const statsByDepto = {};
      
      personas.forEach(persona => {
        const deptoId = persona.id_departamento_nacimiento;
        const deptoNombre = persona.departamento_nacimiento?.nombre || 'Sin departamento';
        
        if (!statsByDepto[deptoId]) {
          statsByDepto[deptoId] = {
            id: deptoId,
            nombre: deptoNombre,
            total: 0,
            masculino: 0,
            femenino: 0,
            otro: 0,
            personas: []
          };
        }
        
        const stats = statsByDepto[deptoId];
        stats.total++;
        stats.personas.push(persona);
        
        switch(persona.sexo) {
          case 'M':
            stats.masculino++;
            break;
          case 'F':
            stats.femenino++;
            break;
          default:
            stats.otro++;
        }
      });
      
      // Convertir a array y ordenar por total descendente
      const estadisticasArray = Object.values(statsByDepto)
        .sort((a, b) => b.total - a.total);
      
      setEstadisticas(estadisticasArray);
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  };

  const loadEstadisticasDepartamento = async (deptoId) => {
    try {
      // Filtrar las estadísticas existentes para el departamento seleccionado
      const deptoStats = estadisticas.find(stat => stat.id == deptoId);
      
      if (deptoStats) {
        setDetallePersonas(deptoStats.personas);
      } else {
        setDetallePersonas([]);
      }
    } catch (error) {
      console.error('Error cargando detalle:', error);
    }
  };

  const getPorcentaje = (valor, total) => {
    if (total === 0) return '0%';
    return `${((valor / total) * 100).toFixed(1)}%`;
  };

  const handleDepartamentoChange = (e) => {
    const value = e.target.value;
    setSelectedDepartamento(value);
    setShowDetalle(!!value);
  };

  const resetFiltro = () => {
    setSelectedDepartamento('');
    setShowDetalle(false);
    setDetallePersonas([]);
  };

  if (loading) {
    return (
      <div className="reporte-container">
        <div className="reporte-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p className="loading-text">Cargando estadísticas...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="reporte-container">
        <div className="reporte-content">
          <div className="error-container">
            <h3>Error</h3>
            <p>{error}</p>
            <button onClick={loadDepartamentos} className="retry-button">
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalGeneral = estadisticas.reduce((sum, stat) => sum + stat.total, 0);
  const totalMasculino = estadisticas.reduce((sum, stat) => sum + stat.masculino, 0);
  const totalFemenino = estadisticas.reduce((sum, stat) => sum + stat.femenino, 0);
  const totalOtro = estadisticas.reduce((sum, stat) => sum + stat.otro, 0);

  return (
    <div className="reporte-container">
      <div className="reporte-content">
        <div className="reporte-header">
          <h1 className="reporte-title">Reporte por Departamento</h1>
          <p className="reporte-subtitle">
            Estadísticas de ciudadanos por sexo y departamento
            {totalGeneral > 0 && ` - Total registros: ${totalGeneral}`}
          </p>
        </div>

        {/* Resumen general */}
        <div className="stats-summary">
          <h2 className="stats-summary-title">Resumen General</h2>
          <div className="summary-cards">
            <div className="summary-card total">
              <div className="summary-value">{totalGeneral}</div>
              <div className="summary-label">Total Personas</div>
            </div>
            <div className="summary-card male">
              <div className="summary-value">{totalMasculino}</div>
              <div className="summary-label">Masculino</div>
              <div className="summary-percentage">{getPorcentaje(totalMasculino, totalGeneral)}</div>
            </div>
            <div className="summary-card female">
              <div className="summary-value">{totalFemenino}</div>
              <div className="summary-label">Femenino</div>
              <div className="summary-percentage">{getPorcentaje(totalFemenino, totalGeneral)}</div>
            </div>
            <div className="summary-card other">
              <div className="summary-value">{totalOtro}</div>
              <div className="summary-label">Otro</div>
              <div className="summary-percentage">{getPorcentaje(totalOtro, totalGeneral)}</div>
            </div>
          </div>
        </div>

        {/* Filtro por departamento */}
        <div className="filter-section">
          <div className="filter-controls">
            <label htmlFor="departamento-select" className="filter-label">
              Filtrar por departamento:
            </label>
            <select
              id="departamento-select"
              value={selectedDepartamento}
              onChange={handleDepartamentoChange}
              className="filter-select"
            >
              <option value="">Todos los departamentos</option>
              {departamentos.map(depto => (
                <option key={depto.id_departamento} value={depto.id_departamento}>
                  {depto.nombre}
                </option>
              ))}
            </select>
            {selectedDepartamento && (
              <button onClick={resetFiltro} className="clear-filter-button">
                Limpiar filtro
              </button>
            )}
          </div>
        </div>

        {/* Tabla de estadísticas */}
        <div className="stats-table-container">
          <h2 className="stats-table-title">
            {selectedDepartamento 
              ? `Estadísticas del departamento: ${departamentos.find(d => d.id_departamento == selectedDepartamento)?.nombre || 'Seleccionado'}`
              : 'Estadísticas por Departamento'
            }
          </h2>
          
          <div className="table-responsive">
            <table className="stats-table">
              <thead>
                <tr>
                  <th>Departamento</th>
                  <th>Total</th>
                  <th>Masculino</th>
                  <th>Femenino</th>
                  <th>Otro</th>
                  <th>% Masculino</th>
                  <th>% Femenino</th>
                  <th>% Otro</th>
                </tr>
              </thead>
              <tbody>
                {(selectedDepartamento 
                  ? estadisticas.filter(stat => stat.id == selectedDepartamento)
                  : estadisticas
                ).map((stat, index) => (
                  <tr 
                    key={stat.id || index} 
                    className={selectedDepartamento ? 'selected-row' : ''}
                    onClick={() => !selectedDepartamento && setSelectedDepartamento(stat.id)}
                    style={!selectedDepartamento ? { cursor: 'pointer' } : {}}
                  >
                    <td className="depto-name">{stat.nombre}</td>
                    <td className="total-count">{stat.total}</td>
                    <td className="male-count">{stat.masculino}</td>
                    <td className="female-count">{stat.femenino}</td>
                    <td className="other-count">{stat.otro}</td>
                    <td className="male-percentage">{getPorcentaje(stat.masculino, stat.total)}</td>
                    <td className="female-percentage">{getPorcentaje(stat.femenino, stat.total)}</td>
                    <td className="other-percentage">{getPorcentaje(stat.otro, stat.total)}</td>
                  </tr>
                ))}
                
                {estadisticas.length === 0 && (
                  <tr>
                    <td colSpan="8" className="no-data">
                      No hay datos disponibles
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detalle de personas (solo cuando hay un departamento seleccionado) */}
        {showDetalle && detallePersonas.length > 0 && (
          <div className="detail-section">
            <h2 className="detail-title">
              Personas registradas en {departamentos.find(d => d.id_departamento == selectedDepartamento)?.nombre || 'este departamento'}
              <span className="detail-count"> ({detallePersonas.length} personas)</span>
            </h2>
            
            <div className="detail-table-container">
              <table className="detail-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre Completo</th>
                    <th>Sexo</th>
                    <th>Fecha Nacimiento</th>
                    <th>Ciudad Nacimiento</th>
                  </tr>
                </thead>
                <tbody>
                  {detallePersonas.map(persona => (
                    <tr key={persona.id_persona}>
                      <td className="person-id">{persona.id_persona}</td>
                      <td className="person-name">
                        {persona.nombre} {persona.apellido}
                      </td>
                      <td className="person-sex">
                        <span className={`sex-badge ${persona.sexo === 'M' ? 'male' : persona.sexo === 'F' ? 'female' : 'other'}`}>
                          {persona.sexo === 'M' ? 'Masculino' : persona.sexo === 'F' ? 'Femenino' : 'Otro'}
                        </span>
                      </td>
                      <td className="person-birthdate">
                        {new Date(persona.fecha_nacimiento).toLocaleDateString()}
                      </td>
                      <td className="person-city">
                        {persona.ciudad_nacimiento?.nombre || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Gráficos (opcional) */}
        {!selectedDepartamento && estadisticas.length > 0 && (
          <div className="charts-section">
            <h2 className="charts-title">Distribución por Departamento</h2>
            <div className="charts-container">
              {estadisticas.slice(0, 10).map(stat => (
                <div key={stat.id} className="chart-item">
                  <div className="chart-label">{stat.nombre}</div>
                  <div className="chart-bar">
                    <div 
                      className="chart-bar-male" 
                      style={{ width: `${(stat.masculino / stat.total) * 100}%` }}
                      title={`Masculino: ${stat.masculino}`}
                    ></div>
                    <div 
                      className="chart-bar-female" 
                      style={{ width: `${(stat.femenino / stat.total) * 100}%` }}
                      title={`Femenino: ${stat.femenino}`}
                    ></div>
                    <div 
                      className="chart-bar-other" 
                      style={{ width: `${(stat.otro / stat.total) * 100}%` }}
                      title={`Otro: ${stat.otro}`}
                    ></div>
                  </div>
                  <div className="chart-total">{stat.total}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReporteDepartamento;
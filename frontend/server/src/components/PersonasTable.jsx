import React, { useState, useEffect } from 'react';
import { personasAPI } from '../services/api';
import './PersonasTable.css';

const PersonasTable = ({ onEdit, refreshTrigger }) => {
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadPersonas = async () => {
    try {
      setLoading(true);
      const response = await personasAPI.getPersonas();
      if (response.success) {
        setPersonas(response.data);
      } else {
        setError('Error al cargar personas');
      }
    } catch (error) {
      setError('Error de conexión');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPersonas();
  }, [refreshTrigger]);

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta persona?')) {
      return;
    }

    try {
      const response = await personasAPI.deletePersona(id);
      if (response.success) {
        await loadPersonas();
        alert('Persona eliminada correctamente');
      } else {
        alert('Error al eliminar persona: ' + response.error);
      }
    } catch (error) {
      alert('Error de conexión al eliminar persona');
      console.error('Error:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        {error}
      </div>
    );
  }

  return (
    <div className="personas-table-container">
      <div className="table-header">
        <h2 className="table-title">Lista de Personas</h2>
        <p className="table-subtitle">Total: {personas.length} personas registradas</p>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead className="table-head">
            <tr className="table-header-row">
              <th className="table-header-cell">
                ID
              </th>
              <th className="table-header-cell">
                Nombre Completo
              </th>
              <th className="table-header-cell">
                Fecha Nacimiento
              </th>
              <th className="table-header-cell">
                Sexo
              </th>
              <th className="table-header-cell">
                Lugar Nacimiento
              </th>
              <th className="table-header-cell">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="table-body">
            {personas.map((persona) => (
              <tr key={persona.id_persona} className="table-row">
                <td className="table-cell id-cell">
                  {persona.id_persona}
                </td>
                <td className="table-cell name-cell">
                  <div>
                    {persona.nombre} {persona.apellido}
                  </div>
                </td>
                <td className="table-cell date-cell">
                  {new Date(persona.fecha_nacimiento).toLocaleDateString()}
                </td>
                <td className="table-cell">
                  <span className={`sex-badge ${
                    persona.sexo === 'M' 
                      ? 'sex-badge-male' 
                      : persona.sexo === 'F' 
                      ? 'sex-badge-female' 
                      : 'sex-badge-other'
                  }`}>
                    {persona.sexo === 'M' ? 'Masculino' : persona.sexo === 'F' ? 'Femenino' : 'Otro'}
                  </span>
                </td>
                <td className="table-cell">
                  {persona.ciudad_nacimiento?.nombre || 'N/A'}
                </td>
                <td className="table-cell actions-cell">
                  <div className="actions-container">
                    <button
                      onClick={() => onEdit(persona)}
                      className="action-button edit-button"
                      aria-label="Editar persona"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(persona.id_persona)}
                      className="action-button delete-button"
                      aria-label="Eliminar persona"
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {personas.length === 0 && (
          <div className="empty-message">
            No hay personas registradas
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonasTable;
import React, { useState } from 'react';
import PersonaForm from '../components/PersonaForm';
import PersonasTable from '../components/PersonasTable';
import { personasAPI } from '../services/api';
import './ReportePersona.css';

const ReportePersona = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingPersona, setEditingPersona] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [error, setError] = useState(null);

  const handleCreate = () => {
    setEditingPersona(null);
    setShowForm(true);
    setError(null);
  };

  const handleEdit = (persona) => {
    setEditingPersona(persona);
    setShowForm(true);
    setError(null);
  };

  const handleSave = async (personaData) => {
    try {
      if (editingPersona) {
        await personasAPI.updatePersona(editingPersona.id_persona, personaData);
      } else {
        await personasAPI.createPersona(personaData);
      }
      
      setShowForm(false);
      setEditingPersona(null);
      setRefreshTrigger(prev => prev + 1);
      setError(null);
    } catch (error) {
      setError('Error al guardar la persona: ' + error.message);
      throw error;
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingPersona(null);
    setError(null);
  };

  return (
    <div className="reporte-persona-container">
      <div className="reporte-persona-content">
        <div className="reporte-persona-header">
          <h1 className="reporte-persona-title">Reporte de Personas</h1>
          <p className="reporte-persona-subtitle">Gestión completa del registro de personas</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {showForm ? (
          <div className="form-container">
            <PersonaForm
              persona={editingPersona}
              onSave={handleSave}
              onCancel={handleCancel}
              isEditing={!!editingPersona}
            />
          </div>
        ) : (
          <>
            <div className="create-button-container">
              <button
                onClick={handleCreate}
                className="create-button"
              >
                <span className="create-button-icon">+</span>
                Agregar Nueva Persona
              </button>
            </div>
            
            <PersonasTable 
              onEdit={handleEdit}
              refreshTrigger={refreshTrigger}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ReportePersona;
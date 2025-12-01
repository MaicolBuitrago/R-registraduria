import React, { useState, useEffect } from 'react';
import { personasAPI } from '../services/api';
import './PersonaForm.css';

const PersonaForm = ({ persona, onSave, onCancel, isEditing }) => {
  const [formData, setFormData] = useState({
    // Información básica
    nombre: '',
    apellido: '',
    fecha_nacimiento: '',
    sexo: '',
    correo: '',
    telefono: '',
    direccion: '',
    tipo_sangre: '',
    tipo_documento: '',
    departamento: '',
    
    // Ubicación nacimiento
    id_pais_nacimiento: null,
    id_departamento_nacimiento: null,
    id_ciudad_nacimiento: null,
    
    // Ubicación residencia
    id_pais_residencia: null,
    id_departamento_residencia: null,
    id_ciudad_residencia: null,
    
    // Relaciones familiares
    id_padre: null,
    id_madre: null
  });

  const [catalogos, setCatalogos] = useState({
    paises: [],
    departamentosNacimiento: [],
    ciudadesNacimiento: [],
    departamentosResidencia: [],
    ciudadesResidencia: [],
    todasPersonas: [] // Para seleccionar padres
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCatalogos();
    if (persona) {
      // Cargar datos de la persona para editar
      loadPersonaData(persona);
    }
  }, [persona]);

  const loadCatalogos = async () => {
    try {
      // Cargar todos los catálogos en paralelo
      const [
        paisesResponse,
        personasResponse
      ] = await Promise.all([
        personasAPI.getPaises(),
        personasAPI.getPersonas()
      ]);
      
      setCatalogos(prev => ({ 
        ...prev, 
        paises: paisesResponse.data || [],
        todasPersonas: personasResponse.data || []
      }));
    } catch (error) {
      console.error('Error cargando catálogos:', error);
    }
  };

  const loadPersonaData = async (personaData) => {
    try {
      // Si tenemos ID, cargamos datos completos de la persona
      if (personaData.id_persona) {
        const response = await personasAPI.getPersona(personaData.id_persona);
        if (response.success) {
          const personaCompleta = response.data;
          
          // Convertir strings vacíos a null
          const cleanedData = Object.keys(formData).reduce((acc, key) => {
            const value = personaCompleta[key];
            acc[key] = (value === '' || value === '') ? null : value;
            return acc;
          }, {});
          
          setFormData(cleanedData);
          
          // Cargar departamentos y ciudades según los datos de la persona
          if (personaCompleta.id_pais_nacimiento) {
            await loadDepartamentos(personaCompleta.id_pais_nacimiento, 'departamentosNacimiento');
          }
          if (personaCompleta.id_departamento_nacimiento) {
            await loadCiudades(personaCompleta.id_departamento_nacimiento, 'ciudadesNacimiento');
          }
          if (personaCompleta.id_pais_residencia) {
            await loadDepartamentos(personaCompleta.id_pais_residencia, 'departamentosResidencia');
          }
          if (personaCompleta.id_departamento_residencia) {
            await loadCiudades(personaCompleta.id_departamento_residencia, 'ciudadesResidencia');
          }
        }
      } else {
        // Si es un objeto persona sin ID (puede ser del listado)
        const cleanedData = Object.keys(formData).reduce((acc, key) => {
          const value = personaData[key];
          acc[key] = (value === '' || value === '') ? null : value;
          return acc;
        }, {});
        setFormData(cleanedData);
      }
    } catch (error) {
      console.error('Error cargando datos de persona:', error);
    }
  };

  const loadDepartamentos = async (idPais, tipo) => {
    if (!idPais) return;
    try {
      const response = await personasAPI.getDepartamentos(idPais);
      setCatalogos(prev => ({
        ...prev,
        [tipo]: response.data || []
      }));
    } catch (error) {
      console.error('Error cargando departamentos:', error);
    }
  };

  const loadCiudades = async (idDepartamento, tipo) => {
    if (!idDepartamento) return;
    try {
      const response = await personasAPI.getCiudades(idDepartamento);
      setCatalogos(prev => ({
        ...prev,
        [tipo]: response.data || []
      }));
    } catch (error) {
      console.error('Error cargando ciudades:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Convertir string vacío a null para campos numéricos
    const processedValue = (value === '' || value === '') ? null : value;
    
    setFormData(prev => ({ ...prev, [name]: processedValue }));

    // Cargar departamentos y ciudades cuando se selecciona un país
    if (name === 'id_pais_nacimiento') {
      loadDepartamentos(value, 'departamentosNacimiento');
      setFormData(prev => ({ 
        ...prev, 
        id_departamento_nacimiento: null,
        id_ciudad_nacimiento: null
      }));
    }
    if (name === 'id_pais_residencia') {
      loadDepartamentos(value, 'departamentosResidencia');
      setFormData(prev => ({ 
        ...prev, 
        id_departamento_residencia: null,
        id_ciudad_residencia: null
      }));
    }

    // Cargar ciudades cuando se selecciona un departamento
    if (name === 'id_departamento_nacimiento') {
      loadCiudades(value, 'ciudadesNacimiento');
      setFormData(prev => ({ ...prev, id_ciudad_nacimiento: null }));
    }
    if (name === 'id_departamento_residencia') {
      loadCiudades(value, 'ciudadesResidencia');
      setFormData(prev => ({ ...prev, id_ciudad_residencia: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Limpiar los datos antes de enviar
      const cleanedData = {
        ...formData,
        // Convertir strings vacíos a null para campos numéricos
        id_pais_nacimiento: formData.id_pais_nacimiento === '' ? null : formData.id_pais_nacimiento,
        id_departamento_nacimiento: formData.id_departamento_nacimiento === '' ? null : formData.id_departamento_nacimiento,
        id_ciudad_nacimiento: formData.id_ciudad_nacimiento === '' ? null : formData.id_ciudad_nacimiento,
        id_pais_residencia: formData.id_pais_residencia === '' ? null : formData.id_pais_residencia,
        id_departamento_residencia: formData.id_departamento_residencia === '' ? null : formData.id_departamento_residencia,
        id_ciudad_residencia: formData.id_ciudad_residencia === '' ? null : formData.id_ciudad_residencia,
        id_padre: formData.id_padre === '' ? null : formData.id_padre,
        id_madre: formData.id_madre === '' ? null : formData.id_madre
      };
      
      // Convertir a números donde sea necesario
      const dataToSend = Object.keys(cleanedData).reduce((acc, key) => {
        const value = cleanedData[key];
        // Si es un campo de ID y no es null, convertirlo a número
        if (key.startsWith('id_') && value !== null && value !== '') {
          acc[key] = Number(value);
        } else {
          acc[key] = value;
        }
        return acc;
      }, {});
      
      console.log('Datos a enviar:', dataToSend);
      await onSave(dataToSend);
    } catch (error) {
      console.error('Error guardando persona:', error);
      throw error; // Re-lanzar el error para que ReportePersona lo maneje
    } finally {
      setLoading(false);
    }
  };

  // Función helper para obtener el valor del select
  const getSelectValue = (value) => {
    return value === null || value === '' ? '' : String(value);
  };

  // Filtrar personas disponibles para padres (excluyendo a la persona actual si está editando)
  const personasDisponiblesParaPadres = catalogos.todasPersonas.filter(p => 
    !isEditing || p.id_persona !== persona?.id_persona
  );

  return (
    <div className="persona-form-container">
      <h2 className="persona-form-title">
        {isEditing ? 'Editar Persona' : 'Agregar Nueva Persona'}
      </h2>
      
      <form onSubmit={handleSubmit} className="persona-form">
        <div className="form-sections">
          
          {/* Sección 1: Información básica */}
          <div className="form-section">
            <h3 className="section-title">Información Básica</h3>
            <div className="persona-form-grid">
              <div className="form-group">
                <label className="form-label">
                  Nombre <span className="required-asterisk">*</span>
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Ingrese el nombre"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Apellido <span className="required-asterisk">*</span>
                </label>
                <input
                  type="text"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Ingrese el apellido"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Fecha Nacimiento <span className="required-asterisk">*</span>
                </label>
                <input
                  type="date"
                  name="fecha_nacimiento"
                  value={formData.fecha_nacimiento}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Sexo <span className="required-asterisk">*</span>
                </label>
                <select
                  name="sexo"
                  value={formData.sexo}
                  onChange={handleChange}
                  required
                  className="form-select"
                >
                  <option value="">Seleccionar...</option>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                  <option value="O">Otro</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Correo Electrónico</label>
                <input
                  type="email"
                  name="correo"
                  value={formData.correo || ''}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="ejemplo@correo.com"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Teléfono</label>
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono || ''}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="+57 300 123 4567"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Dirección</label>
                <input
                  type="text"
                  name="direccion"
                  value={formData.direccion || ''}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Dirección completa"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tipo de Sangre</label>
                <select
                  name="tipo_sangre"
                  value={formData.tipo_sangre || ''}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="">Seleccionar...</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Tipo de Documento</label>
                <select
                  name="tipo_documento"
                  value={formData.tipo_documento || ''}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="">Seleccionar...</option>
                  <option value="CC">Cédula de Ciudadanía</option>
                  <option value="TI">Tarjeta de Identidad</option>
                  <option value="CE">Cédula de Extranjería</option>
                  <option value="PA">Pasaporte</option>
                  <option value="RC">Registro Civil</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sección 2: Lugar de nacimiento */}
          <div className="form-section">
            <h3 className="section-title">Lugar de Nacimiento</h3>
            <div className="persona-form-grid">
              <div className="form-group">
                <label className="form-label">País</label>
                <select
                  name="id_pais_nacimiento"
                  value={getSelectValue(formData.id_pais_nacimiento)}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="">Seleccionar país...</option>
                  {catalogos.paises.map(pais => (
                    <option key={pais.id_pais} value={pais.id_pais}>
                      {pais.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Departamento</label>
                <select
                  name="id_departamento_nacimiento"
                  value={getSelectValue(formData.id_departamento_nacimiento)}
                  onChange={handleChange}
                  disabled={!formData.id_pais_nacimiento}
                  className="form-select"
                >
                  <option value="">Seleccionar departamento...</option>
                  {catalogos.departamentosNacimiento.map(depto => (
                    <option key={depto.id_departamento} value={depto.id_departamento}>
                      {depto.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Ciudad</label>
                <select
                  name="id_ciudad_nacimiento"
                  value={getSelectValue(formData.id_ciudad_nacimiento)}
                  onChange={handleChange}
                  disabled={!formData.id_departamento_nacimiento}
                  className="form-select"
                >
                  <option value="">Seleccionar ciudad...</option>
                  {catalogos.ciudadesNacimiento.map(ciudad => (
                    <option key={ciudad.id_ciudad} value={ciudad.id_ciudad}>
                      {ciudad.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Sección 3: Lugar de residencia */}
          <div className="form-section">
            <h3 className="section-title">Lugar de Residencia</h3>
            <div className="persona-form-grid">
              <div className="form-group">
                <label className="form-label">País</label>
                <select
                  name="id_pais_residencia"
                  value={getSelectValue(formData.id_pais_residencia)}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="">Seleccionar país...</option>
                  {catalogos.paises.map(pais => (
                    <option key={pais.id_pais} value={pais.id_pais}>
                      {pais.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Departamento</label>
                <select
                  name="id_departamento_residencia"
                  value={getSelectValue(formData.id_departamento_residencia)}
                  onChange={handleChange}
                  disabled={!formData.id_pais_residencia}
                  className="form-select"
                >
                  <option value="">Seleccionar departamento...</option>
                  {catalogos.departamentosResidencia.map(depto => (
                    <option key={depto.id_departamento} value={depto.id_departamento}>
                      {depto.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Ciudad</label>
                <select
                  name="id_ciudad_residencia"
                  value={getSelectValue(formData.id_ciudad_residencia)}
                  onChange={handleChange}
                  disabled={!formData.id_departamento_residencia}
                  className="form-select"
                >
                  <option value="">Seleccionar ciudad...</option>
                  {catalogos.ciudadesResidencia.map(ciudad => (
                    <option key={ciudad.id_ciudad} value={ciudad.id_ciudad}>
                      {ciudad.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Sección 4: Relaciones familiares */}
          <div className="form-section">
            <h3 className="section-title">Relaciones Familiares (Opcional)</h3>
            <div className="persona-form-grid">
              <div className="form-group">
                <label className="form-label">Padre</label>
                <select
                  name="id_padre"
                  value={getSelectValue(formData.id_padre)}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="">Seleccionar padre...</option>
                  {personasDisponiblesParaPadres
                    .filter(p => p.sexo === 'M') // Solo hombres para padre
                    .map(padre => (
                      <option key={padre.id_persona} value={padre.id_persona}>
                        {padre.nombre} {padre.apellido} - {padre.id_persona}
                      </option>
                    ))
                  }
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Madre</label>
                <select
                  name="id_madre"
                  value={getSelectValue(formData.id_madre)}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="">Seleccionar madre...</option>
                  {personasDisponiblesParaPadres
                    .filter(p => p.sexo === 'F') // Solo mujeres para madre
                    .map(madre => (
                      <option key={madre.id_persona} value={madre.id_persona}>
                        {madre.nombre} {madre.apellido} - {madre.id_persona}
                      </option>
                    ))
                  }
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="form-actions">
          <button
            type="button"
            onClick={onCancel}
            className="cancel-button"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="submit-button"
          >
            {loading ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Crear')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PersonaForm;
// services/api.js

// Usar variable de entorno o valor por defecto
const API_BASE = import.meta.env.VITE_API_URL || '';

// Función helper para construir URLs completas
const buildUrl = (endpoint) => {
  // Si tenemos una API_BASE específica, usarla
  if (API_BASE) {
    return `${API_BASE}${endpoint}`;
  }
  // Si no, usar ruta relativa (para desarrollo con proxy)
  return endpoint;
};

// Función helper para manejar respuestas HTTP
const handleResponse = async (response) => {
  console.log('Respuesta HTTP:', {
    status: response.status,
    statusText: response.statusText,
    url: response.url
  });

  // Si la respuesta no es OK, manejar el error
  if (!response.ok) {
    let errorMessage = `Error ${response.status}: ${response.statusText}`;
    
    try {
      // Intentar obtener el cuerpo del error
      const errorData = await response.text();
      console.error('Contenido del error:', errorData);
      
      // Si es HTML, es probablemente una página de error del servidor
      if (errorData.trim().startsWith('<!DOCTYPE') || errorData.trim().startsWith('<html')) {
        errorMessage = `Error del servidor (${response.status}): Se recibió HTML en lugar de JSON. Verifica que el backend esté corriendo correctamente.`;
      } else {
        // Intentar parsear como JSON
        try {
          const parsedError = JSON.parse(errorData);
          errorMessage = parsedError.error || parsedError.message || errorMessage;
        } catch {
          // Si no es JSON, usar el texto como está
          errorMessage = errorData || errorMessage;
        }
      }
    } catch (e) {
      console.error('Error al leer respuesta:', e);
    }
    
    throw new Error(errorMessage);
  }

  // Intentar parsear como JSON
  const text = await response.text();
  console.log('Respuesta texto:', text.substring(0, 200)); // Log primeros 200 chars
  
  if (!text) {
    return { success: true, message: 'Operación exitosa' };
  }

  try {
    const data = JSON.parse(text);
    return data;
  } catch (error) {
    console.error('Error al parsear JSON:', error, 'Texto recibido:', text);
    throw new Error(`Respuesta no es JSON válido: ${text.substring(0, 100)}...`);
  }
};

export const personasAPI = {
  // Obtener todas las personas
  getPersonas: async () => {
    try {
      const url = buildUrl('/api/personas');
      console.log('Solicitando personas desde:', url);
      const response = await fetch(url);
      return await handleResponse(response);
    } catch (error) {
      console.error('Error en getPersonas:', error);
      throw error;
    }
  },

  // Obtener persona por ID
  getPersona: async (id) => {
    try {
      const url = buildUrl(`/api/personas/${id}`);
      console.log('Solicitando persona desde:', url);
      const response = await fetch(url);
      return await handleResponse(response);
    } catch (error) {
      console.error(`Error en getPersona(${id}):`, error);
      throw error;
    }
  },

  // Crear persona
  createPersona: async (personaData) => {
    try {
      console.log('Creando persona:', personaData);
      const url = buildUrl('/api/personas');
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(personaData),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error en createPersona:', error);
      throw error;
    }
  },

  // Actualizar persona
  updatePersona: async (id, personaData) => {
    try {
      console.log(`Actualizando persona ${id}:`, personaData);
      const url = buildUrl(`/api/personas/${id}`);
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(personaData),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`Error en updatePersona(${id}):`, error);
      throw error;
    }
  },

  // Eliminar persona
  deletePersona: async (id) => {
    try {
      console.log(`Eliminando persona ${id}`);
      const url = buildUrl(`/api/personas/${id}`);
      const response = await fetch(url, {
        method: 'DELETE',
      });
      return await handleResponse(response);
    } catch (error) {
      console.error(`Error en deletePersona(${id}):`, error);
      throw error;
    }
  },

  // Catálogos
  getPaises: async () => {
    try {
      const url = buildUrl('/api/personas/catalogos/paises');
      console.log('Solicitando países desde:', url);
      const response = await fetch(url);
      return await handleResponse(response);
    } catch (error) {
      console.error('Error en getPaises:', error);
      throw error;
    }
  },

  getDepartamentos: async (idPais) => {
    try {
      const url = buildUrl(`/api/personas/catalogos/departamentos/${idPais}`);
      console.log('Solicitando departamentos desde:', url);
      const response = await fetch(url);
      return await handleResponse(response);
    } catch (error) {
      console.error(`Error en getDepartamentos(${idPais}):`, error);
      throw error;
    }
  },

  getCiudades: async (idDepartamento) => {
    try {
      const url = buildUrl(`/api/personas/catalogos/ciudades/${idDepartamento}`);
      console.log('Solicitando ciudades desde:', url);
      const response = await fetch(url);
      return await handleResponse(response);
    } catch (error) {
      console.error(`Error en getCiudades(${idDepartamento}):`, error);
      throw error;
    }
  }
};

// Función para verificar la conexión con el backend
export const checkBackendConnection = async () => {
  try {
    const url = buildUrl('/api/personas');
    console.log('Verificando conexión con el backend en:', url);
    const response = await fetch(url);
    
    if (response.ok) {
      console.log('✅ Backend conectado correctamente');
      return { connected: true, status: response.status };
    } else {
      console.warn('⚠️ Backend respondió con error:', response.status);
      return { connected: false, status: response.status };
    }
  } catch (error) {
    console.error('❌ Error conectando al backend:', error.message);
    return { connected: false, error: error.message };
  }
};

// Función para debuggear la configuración
export const logAPIConfig = () => {
  console.log('=== Configuración API ===');
  console.log('VITE_API_URL:', import.meta.env.VITE_API_URL);
  console.log('API_BASE:', API_BASE);
  console.log('Modo producción:', import.meta.env.PROD);
  console.log('=======================');
};

// Ejecutar log de configuración al cargar
logAPIConfig();
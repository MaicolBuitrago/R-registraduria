// routes/personasRoutes.js
import express from "express";
import { supabase } from "../server/db.js";

const router = express.Router();

// Routes - Personas (accesibles en /api/personas)
router.get("/personas", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('persona')  
      .select(`
        *,
        pais_nacimiento: pais!id_pais_nacimiento (nombre),  
        departamento_nacimiento: departamento!id_departamento_nacimiento (nombre),  
        ciudad_nacimiento: ciudad!id_ciudad_nacimiento (nombre), 
        documentos: documento (*)  
      `)
      .order('id_persona', { ascending: true });
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: data,
      count: data.length
    });
  } catch (error) {
    console.error('Error al obtener personas:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get("/personas/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('persona')  
      .select(`
        *,
        pais_nacimiento: pais!id_pais_nacimiento (*),  
        departamento_nacimiento: departamento!id_departamento_nacimiento (*),  
        ciudad_nacimiento: ciudad!id_ciudad_nacimiento (*),  
        pais_residencia: pais!id_pais_residencia (*),  
        departamento_residencia: departamento!id_departamento_residencia (*),  
        ciudad_residencia: ciudad!id_ciudad_residencia (*),  
        documentos: documento (*),  
        padre: persona!id_padre (id_persona, nombre, apellido),  
        madre: persona!id_madre (id_persona, nombre, apellido)  
      `)
      .eq('id_persona', id)
      .single();
    
    if (error) throw error;
    
    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'Persona no encontrada'
      });
    }

    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error al obtener persona:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post("/personas", async (req, res) => {
  try {
    const personaData = req.body;
    
    // Validaciones básicas
    if (!personaData.nombre || !personaData.apellido || !personaData.fecha_nacimiento || !personaData.sexo) {
      return res.status(400).json({
        success: false,
        error: 'Nombre, apellido, fecha_nacimiento y sexo son campos requeridos'
      });
    }

    const { data, error } = await supabase
      .from('persona')  
      .insert([personaData])
      .select()
      .single();
    
    if (error) throw error;
    
    res.status(201).json({
      success: true,
      data: data,
      message: 'Persona creada correctamente'
    });
  } catch (error) {
    console.error('Error al crear persona:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.put("/personas/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const personaData = req.body;

    const { data, error } = await supabase
      .from('persona')  
      .update(personaData)
      .eq('id_persona', id)
      .select()
      .single();
    
    if (error) throw error;

    res.json({
      success: true,
      data: data,
      message: 'Persona actualizada correctamente'
    });
  } catch (error) {
    console.error('Error al actualizar persona:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.delete("/personas/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    const { error } = await supabase
      .from('persona') 
      .delete()
      .eq('id_persona', id);
    
    if (error) throw error;
    
    res.json({
      success: true,
      message: 'Persona eliminada correctamente'
    });
  } catch (error) {
    console.error('Error al eliminar persona:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Routes - Documentos (anidadas bajo personas)
router.post("/personas/:id/documentos", async (req, res) => {
  try {
    const { id } = req.params;
    const documentoData = {
      ...req.body,
      id_persona: parseInt(id)
    };
    
    if (!documentoData.tipo || !documentoData.numero) {
      return res.status(400).json({
        success: false,
        error: 'Tipo y número son campos requeridos'
      });
    }

    const { data, error } = await supabase
      .from('documento')  
      .insert([documentoData])
      .select()
      .single();
    
    if (error) throw error;
    
    res.status(201).json({
      success: true,
      data: data,
      message: 'Documento creado correctamente'
    });
  } catch (error) {
    console.error('Error al crear documento:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get("/personas/:id/documentos", async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('documento')  
      .select('*')
      .eq('id_persona', id);
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error al obtener documentos:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Routes - Catálogos
router.get("/personas/catalogos/paises", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('pais')  
      .select('*')
      .order('nombre');
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error al obtener países:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get("/personas/catalogos/departamentos/:idPais", async (req, res) => {
  try {
    const { idPais } = req.params;
    
    const { data, error } = await supabase
      .from('departamento')  
      .select('*')
      .eq('id_pais', idPais)
      .order('nombre');
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error al obtener departamentos:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get("/personas/catalogos/ciudades/:idDepartamento", async (req, res) => {
  try {
    const { idDepartamento } = req.params;
    
    const { data, error } = await supabase
      .from('ciudad')  
      .select('*')
      .eq('id_departamento', idDepartamento)
      .order('nombre');
    
    if (error) throw error;
    
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error al obtener ciudades:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
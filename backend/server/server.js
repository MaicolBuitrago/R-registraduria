// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import personasRoutes from "../routes/personasRoutes.js";

dotenv.config();

const app = express();

// Middlewares básicos
app.use(cors({
  origin: ["https://registraduria-r.netlify.app", "http://localhost:5173"]
}));

app.use(express.json());

// ✅ Todas las rutas bajo /api
app.use("/api", personasRoutes);

// Ruta de salud mejorada
app.get("/api/health", async (req, res) => {
  try {
    const { data, error } = await supabase.from('Pais').select('count');
    
    if (error) {
      return res.json({
        success: false,
        message: "Conectado a Supabase pero error en consulta",
        error: error.message
      });
    }
    
    res.json({
      success: true,
      message: '✅ Servidor y base de datos funcionando correctamente',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada'
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Servidor Personas corriendo en http://localhost:${PORT}`);
});
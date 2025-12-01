import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import personasRoutes from "../routes/personasRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: '*',  
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use("/api", personasRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Backend funcionando" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});
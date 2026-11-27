import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { conectarDB } from './config/db.js';
import { registrarClienteSSE } from './services/sseService.js';
import corridaRoutes from './routes/corridaRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Verificación de estado
app.get('/api/health', (req, res) => {
  const estadoMongo = mongoose.connection.readyState === 1 ? 'conectado' : 'desconectado';
  res.json({
    ok: true,
    servicio: 'backend-monitoreo-motor',
    mongodb: estadoMongo,
    timestamp: new Date().toISOString()
  });
});

// Canal en tiempo real para el frontend
app.get('/api/stream', registrarClienteSSE);

// Rutas REST de la API
app.use('/api', corridaRoutes);

const iniciarServidor = async () => {
  await conectarDB();
  app.listen(PORT, () => {
    console.log(`Servidor Express escuchando en http://localhost:${PORT}`);
  });
};

iniciarServidor();
// Importar dependencias principales del servidor
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { conectarDB } from './config/db.js';
import corridaRoutes from './routes/corridaRoutes.js';

// Cargar variables de entorno desde .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares base
app.use(cors());
app.use(express.json());

// Endpoint de verificación de estado del servidor y base de datos
app.get('/api/health', (req, res) => {
  const estadoMongo = mongoose.connection.readyState === 1 ? 'conectado' : 'desconectado';
  res.json({
    ok: true,
    servicio: 'backend-monitoreo-motor',
    mongodb: estadoMongo,
    timestamp: new Date().toISOString()
  });
});

// Registrar rutas de la API
app.use('/api', corridaRoutes);

// Iniciar conexión a MongoDB y levantar servidor HTTP
const iniciarServidor = async () => {
  await conectarDB();
  app.listen(PORT, () => {
    console.log(`Servidor Express escuchando en http://localhost:${PORT}`);
  });
};

iniciarServidor();
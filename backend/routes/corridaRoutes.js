// Importar Router de Express y controladores de corridas e historial
import { Router } from 'express';
import {
  iniciarCorrida,
  finalizarCorrida,
  obtenerCorridas,
  obtenerMediciones,
  obtenerAlertas
} from '../controllers/corridaController.js';

const router = Router();

// Rutas para gestión de corridas experimentales
router.post('/corridas/iniciar', iniciarCorrida);
router.patch('/corridas/:id/finalizar', finalizarCorrida);
router.get('/corridas', obtenerCorridas);

// Rutas para consulta de series de tiempo y eventos anómalos
router.get('/mediciones', obtenerMediciones);
router.get('/alertas', obtenerAlertas);

export default router;
import { Router } from 'express';
import {
  iniciarCorrida,
  finalizarCorrida,
  obtenerCorridas,
  obtenerMediciones,
  obtenerAlertas,
  registrarTelemetria
} from '../controllers/corridaController.js';

const router = Router();

router.post('/corridas/iniciar', iniciarCorrida);
router.patch('/corridas/:id/finalizar', finalizarCorrida);
router.get('/corridas', obtenerCorridas);
router.get('/mediciones', obtenerMediciones);
router.get('/alertas', obtenerAlertas);
router.post('/telemetria', registrarTelemetria);

export default router;
// Importar modelos de MongoDB y servicios de detección y tiempo real
import Corrida from '../models/Corrida.js';
import Medicion from '../models/Medicion.js';
import Alerta from '../models/Alerta.js';
import { evaluarTelemetria } from './detectorService.js';
import { emitirEventoSSE } from './sseService.js';

// Buffer en memoria con las últimas 30 lecturas por motor para ventanas móviles
const ventanasPorMotor = new Map();
const TAMANO_VENTANA = 30;

// Función central: valida, evalúa, guarda en MongoDB y emite al frontend
export const procesarTelemetria = async (datos) => {
  const { motor_id, timestamp_ms, lecturas } = datos;

  if (!motor_id || !lecturas?.corriente || !lecturas?.vibracion || !lecturas?.temperatura) {
    throw new Error('Estructura incompleta: se requiere motor_id y lecturas (corriente, vibracion, temperatura)');
  }

  // Obtener ventana móvil y ejecutar detectores en JS
  const historial = ventanasPorMotor.get(motor_id) || [];
  const resultadoDeteccion = evaluarTelemetria(lecturas, historial);

  historial.push(lecturas);
  if (historial.length > TAMANO_VENTANA) historial.shift();
  ventanasPorMotor.set(motor_id, historial);

  // Buscar si existe una corrida experimental activa para etiquetar automáticamente
  const corridaActiva = await Corrida.findOne({ motor_id, activa: true });

  // Guardar medición en MongoDB
  const nuevaMedicion = await Medicion.create({
    motor_id,
    corrida_id: corridaActiva ? corridaActiva._id : null,
    timestamp_sensor: timestamp_ms ? new Date(timestamp_ms) : new Date(),
    etiqueta_real: corridaActiva ? corridaActiva.condicion : 'sin_etiquetar',
    lecturas,
    deteccion: resultadoDeteccion
  });

  // Si algún detector marcó anomalía, guardar registro en la colección Alertas
  if (resultadoDeteccion.umbrales?.es_anomalia) {
    await Alerta.create({
      motor_id,
      corrida_id: corridaActiva ? corridaActiva._id : null,
      medicion_id: nuevaMedicion._id,
      origen_detector: 'umbrales',
      variables_afectadas: resultadoDeteccion.umbrales.variables_fuera_rango
    });
  }

  if (resultadoDeteccion.algoritmo_anomalia?.es_anomalia) {
    await Alerta.create({
      motor_id,
      corrida_id: corridaActiva ? corridaActiva._id : null,
      medicion_id: nuevaMedicion._id,
      origen_detector: 'algoritmo_anomalia',
      variables_afectadas: resultadoDeteccion.algoritmo_anomalia.variables_afectadas,
      score: resultadoDeteccion.algoritmo_anomalia.score
    });
  }

  // Retransmitir al frontend en tiempo real
  const paqueteEmitido = {
    tipo: 'telemetria',
    medicion_id: nuevaMedicion._id,
    motor_id: nuevaMedicion.motor_id,
    corrida_id: nuevaMedicion.corrida_id,
    etiqueta_real: nuevaMedicion.etiqueta_real,
    timestamp: nuevaMedicion.timestamp_sensor,
    lecturas: nuevaMedicion.lecturas,
    deteccion: nuevaMedicion.deteccion
  };

  emitirEventoSSE(paqueteEmitido);
  return paqueteEmitido;
};
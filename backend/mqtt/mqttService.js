import { createMqttClient } from './mqttClient.js';
import { procesarTelemetria } from '../services/telemetriaService.js';

export function startMqttService() {
  return createMqttClient({
    onTelemetry: async (datos) => {
      try {
        const resultado = await procesarTelemetria(datos);
        console.log(
          '[MQTT] Medicion guardada y procesada:',
          resultado?.medicion_id || datos.motor_id
        );
      } catch (err) {
        console.error('[MQTT] Error al procesar telemetria:', err.message);
      }
    },
    onStatus: ({ topic, raw }) => {
      console.log(`[MQTT] Estado en ${topic}: ${raw}`);
    }
  });
}
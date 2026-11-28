import mqtt from 'mqtt';
import 'dotenv/config';
import { parseTelemetryPayload } from './telemetryParser.js';

export function createMqttClient(handlers = {}) {
  const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';
  const telemetriaTopic =
    process.env.MQTT_TOPIC_TELEMETRIA || 'dwssr/bomba/esp32-01/telemetria';
  const estadoTopic =
    process.env.MQTT_TOPIC_ESTADO || 'dwssr/bomba/esp32-01/estado';

  const options = {
    clientId: process.env.MQTT_CLIENT_ID || `dwssr-mqtt-${Date.now()}`,
    reconnectPeriod: Number(process.env.MQTT_RECONNECT_PERIOD_MS) || 3000,
    clean: true
  };

  if (process.env.MQTT_USERNAME) {
    options.username = process.env.MQTT_USERNAME;
  }
  if (process.env.MQTT_PASSWORD) {
    options.password = process.env.MQTT_PASSWORD;
  }

  const client = mqtt.connect(brokerUrl, options);
  const topics = [telemetriaTopic, estadoTopic];

  client.on('connect', () => {
    console.log('[MQTT] Conectado al broker:', brokerUrl);

    client.subscribe(topics, { qos: 1 }, (err, granted) => {
      if (err) {
        console.error('[MQTT] Error al suscribirse a topics:', err.message);
        return;
      }
      const subscribedNames = granted.map((item) => item.topic).join(', ');
      console.log('[MQTT] Suscrito a topics:', subscribedNames);
    });
  });

  client.on('message', (topic, payload) => {
    if (topic === telemetriaTopic) {
      try {
        const parsed = parseTelemetryPayload(payload, topic);
        if (typeof handlers.onTelemetry === 'function') {
          handlers.onTelemetry(parsed);
        } else {
          console.log('[MQTT] Telemetria valida recibida:', parsed);
        }
      } catch (err) {
        console.warn('[MQTT] Mensaje de telemetria descartado:', err.message);
      }
      return;
    }

    if (topic === estadoTopic) {
      const rawText = Buffer.isBuffer(payload)
        ? payload.toString('utf8').trim()
        : String(payload ?? '').trim();

      if (typeof handlers.onStatus === 'function') {
        handlers.onStatus({ topic, raw: rawText });
      } else {
        console.log('[MQTT] Estado recibido en', topic, ':', rawText);
      }
    }
  });

  client.on('reconnect', () => {
    console.log('[MQTT] Intentando reconectar al broker...');
  });

  client.on('offline', () => {
    console.log('[MQTT] Cliente sin conexion al broker');
  });

  client.on('error', (err) => {
    console.error('[MQTT] Error de conexion:', err.message);
  });

  return client;
}
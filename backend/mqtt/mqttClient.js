import mqtt from 'mqtt';
import 'dotenv/config';

export function createMqttClient() {
  const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';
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

  client.on('connect', () => {
    console.log('[MQTT] Conectado al broker:', brokerUrl);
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
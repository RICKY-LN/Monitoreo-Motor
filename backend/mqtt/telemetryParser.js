function extractMotorIdFromTopic(topic) {
  if (typeof topic !== 'string') return null;
  const parts = topic.split('/');
  return parts[2] || null;
}

function toFiniteNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function parseTelemetryPayload(rawPayload, topic = '') {
  const rawText = Buffer.isBuffer(rawPayload)
    ? rawPayload.toString('utf8').trim()
    : String(rawPayload ?? '').trim();

  if (!rawText) {
    throw new Error('Payload vacio');
  }

  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error('Payload no es un JSON valido');
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Payload JSON debe ser un objeto');
  }

  const sourceLecturas =
    data.lecturas && typeof data.lecturas === 'object' ? data.lecturas : data;

  const corriente = toFiniteNumber(sourceLecturas.corriente);
  const vibracion = toFiniteNumber(sourceLecturas.vibracion);
  const temperatura = toFiniteNumber(sourceLecturas.temperatura);

  if (corriente === null || vibracion === null || temperatura === null) {
    throw new Error(
      'Faltan lecturas numericas validas (corriente, vibracion, temperatura)'
    );
  }

  const motorId =
    (typeof data.motor_id === 'string' && data.motor_id.trim()) ||
    extractMotorIdFromTopic(topic) ||
    'esp32-01';

  const rawTimestamp = data.timestamp_ms ?? data.timestamp;
  const parsedTimestamp = toFiniteNumber(rawTimestamp);
  const timestampMs = parsedTimestamp !== null ? parsedTimestamp : Date.now();

  return {
    motor_id: motorId,
    timestamp_ms: timestampMs,
    lecturas: {
      corriente,
      vibracion,
      temperatura
    }
  };
}
// Endpoints del backend (coordinado con Víctor y Saúl):
//   GET /api/stream            -> SSE, evento "telemetria" (o mensaje por defecto)
//   GET /api/mediciones?runId=&soloAnomalias=&limit=
//   GET /api/alertas?runId=&limit=
//   GET /api/corridas
export const MOCK = import.meta.env.VITE_MOCK === 'true';
const UNITS = { corriente: 'A', vibracion: 'g', temperatura: '°C' };
const history = [];

function fake(i) {
  const spike = i % 40 > 33; // anomalía simulada
  const r = (b, a) => +(b + (Math.random() - 0.5) * a + (spike ? a * 3 : 0)).toFixed(2);
  const readings = { corriente: r(1.2, 0.2), vibracion: r(0.3, 0.1), temperatura: r(38, 1) };
  return {
    deviceId: 'EJEMPLO-motor',
    runId: 'EJEMPLO-simulada',
    ts: new Date().toISOString(),
    readings,
    units: UNITS,
    detections: [
      { method: 'Umbrales fijos', score: readings.corriente, anomaly: readings.corriente > 1.6 },
      { method: 'z-score en ventana', score: +(spike ? 3.4 : Math.random() * 1.5).toFixed(2), anomaly: spike },
    ],
  };
}

function normalizarMedicion(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const payload = raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data) ? raw.data : raw;
  return {
    deviceId: payload.deviceId ?? payload.dispositivo ?? 'motor-01',
    runId: payload.runId ?? payload.corrida ?? 'sin-corrida',
    ts: payload.ts ?? payload.timestamp ?? payload.fechaHora ?? new Date().toISOString(),
    readings: payload.readings && typeof payload.readings === 'object' ? payload.readings : {},
    units: payload.units && typeof payload.units === 'object' ? payload.units : UNITS,
    detections: Array.isArray(payload.detections) ? payload.detections : [],
  };
}

export function connect(onData, onStatus) {
  if (MOCK) {
    let i = 0;
    onStatus(true);
    const id = setInterval(() => {
      const m = fake(i++);
      history.unshift(m);
      onData(m);
    }, 1000);
    return () => clearInterval(id);
  }

  const es = new EventSource('/api/stream');
  const manejarEvento = (e) => {
    try {
      const parsed = JSON.parse(e.data);
      const limpia = normalizarMedicion(parsed);
      if (limpia) onData(limpia);
    } catch (err) {
      console.error('Mensaje SSE inválido:', err);
    }
  };

  es.addEventListener('telemetria', manejarEvento);
  es.onmessage = manejarEvento;
  es.onopen = () => onStatus(true);
  es.onerror = () => onStatus(false);
  return () => es.close();
}

export async function fetchHistory({ runId, soloAnomalias }) {
  if (MOCK) {
    return history
      .filter((m) => (!soloAnomalias || m.detections.some((d) => Boolean(d?.anomaly))) && (!runId || m.runId === runId))
      .slice(0, 50);
  }
  const q = new URLSearchParams({
    limit: 50,
    ...(runId && { runId }),
    ...(soloAnomalias && { soloAnomalias: 1 }),
  });
  const res = await fetch(`/api/mediciones?${q}`);
  if (!res.ok) throw new Error('No se pudo consultar el historial');
  const data = await res.json();
  const lista = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : Array.isArray(data?.data) ? data.data : [];
  return lista.map(normalizarMedicion).filter(Boolean);
}

export async function fetchAlerts({ runId } = {}) {
  if (MOCK) {
    return history
      .filter((m) => m.detections.some((d) => Boolean(d?.anomaly)) && (!runId || m.runId === runId))
      .slice(0, 30);
  }
  const q = new URLSearchParams({ limit: 30, ...(runId && { runId }) });
  const res = await fetch(`/api/alertas?${q}`);
  if (!res.ok) return [];
  const data = await res.json();
  const lista = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : Array.isArray(data?.data) ? data.data : [];
  return lista.map(normalizarMedicion).filter(Boolean);
}

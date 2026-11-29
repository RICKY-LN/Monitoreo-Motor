// Contrato asumido con el backend (acordarlo con Víctor y Saúl; ajustar aquí si cambia):
//   GET /api/stream            SSE, evento "telemetria": { deviceId, runId, ts, readings:{var:valor}, units:{var:unidad},
//                              detections:[{ method, score, anomaly }] }
//   GET /api/mediciones?runId=&soloAnomalias=&limit=   -> [ mismo objeto que el evento ]
//   GET /api/estado            -> { online: boolean }
export const MOCK = import.meta.env.VITE_MOCK === 'true';
const UNITS = { corriente: 'A', vibracion: 'g', temperatura: '°C' };
const history = [];

function fake(i) {
  const spike = i % 40 > 33; // anomalía simulada
  const r = (b, a) => +(b + (Math.random() - 0.5) * a + (spike ? a * 3 : 0)).toFixed(2);
  const readings = { corriente: r(1.2, 0.2), vibracion: r(0.3, 0.1), temperatura: r(38, 1) };
  return {
    deviceId: 'EJEMPLO-motor', runId: 'EJEMPLO-simulada', ts: new Date().toISOString(), readings, units: UNITS,
    detections: [
      { method: 'Umbrales fijos', score: readings.corriente, anomaly: readings.corriente > 1.6 },
      { method: 'z-score en ventana', score: +(spike ? 3.4 : Math.random() * 1.5).toFixed(2), anomaly: spike },
    ],
  };
}

export function connect(onData, onStatus) {
  if (MOCK) {
    let i = 0;
    onStatus(true);
    const id = setInterval(() => { const m = fake(i++); history.unshift(m); onData(m); }, 1000);
    return () => clearInterval(id);
  }
  const es = new EventSource('/api/stream');
  es.addEventListener('telemetria', (e) => onData(JSON.parse(e.data)));
  es.onopen = () => onStatus(true);
  es.onerror = () => onStatus(false); // EventSource reintenta solo
  return () => es.close();
}

export async function fetchHistory({ runId, soloAnomalias }) {
  if (MOCK) return history.filter((m) => (!soloAnomalias || m.detections.some((d) => d.anomaly)) && (!runId || m.runId === runId)).slice(0, 50);
  const q = new URLSearchParams({ limit: 50, ...(runId && { runId }), ...(soloAnomalias && { soloAnomalias: 1 }) });
  const res = await fetch(`/api/mediciones?${q}`);
  if (!res.ok) throw new Error('No se pudo consultar el historial');
  return res.json();
}

import './style.css';
import { connect, fetchHistory, fetchAlerts, MOCK } from './api.js';

if (MOCK) {
  $b('bannerEjemplo').hidden = false;
  document.title = '[EJEMPLO] Monitoreo de motor';
}
function $b(id) {
  return document.getElementById(id);
}

const $ = (id) => document.getElementById(id);
const series = {}; // variable -> últimos valores
const MAX = 60;
let ultimaFirmaAnomalia = '';

function sparkline(vals, bad) {
  if (!Array.isArray(vals) || vals.length < 2) return '';
  const min = Math.min(...vals),
    max = Math.max(...vals),
    span = max - min || 1;
  const pts = vals
    .map((v, i) => `${(i / (MAX - 1)) * 200},${40 - ((v - min) / span) * 36 - 2}`)
    .join(' ');
  return `<svg viewBox="0 0 200 40" class="h-10 w-full" role="img" aria-label="Tendencia"><polyline fill="none" stroke="${bad ? '#C2410C' : '#0F766E'}" stroke-width="2" points="${pts}"/></svg>`;
}

function pintarVariables(m, bad) {
  const readings = m.readings && typeof m.readings === 'object' ? m.readings : {};
  const units = m.units && typeof m.units === 'object' ? m.units : {};
  const entries = Object.entries(readings);
  if (!entries.length) {
    $('variables').innerHTML = `<p class="text-sm text-slate-500">Sin lecturas en este mensaje.</p>`;
    return;
  }
  $('variables').innerHTML = entries
    .map(([k, v]) => {
      const num = Number(v);
      if (Number.isFinite(num)) {
        (series[k] ||= []).push(num);
        if (series[k].length > MAX) series[k].shift();
      }
      return `<article class="rounded border border-linea bg-white p-4">
      <h3 class="text-sm capitalize text-slate-600">${k}</h3>
      <p class="font-num text-3xl">${v} <span class="text-base text-slate-500">${units[k] ?? ''}</span></p>
      ${sparkline(series[k], bad)}</article>`;
    })
    .join('');
}

function pintarDetectores(m) {
  const detections = Array.isArray(m.detections) ? m.detections : [];
  if (!detections.length) {
    $('detectores').innerHTML = `<tr><td class="p-2 text-slate-500" colspan="3">Sin resultados de detectores</td></tr>`;
    return;
  }
  $('detectores').innerHTML = detections
    .map((d) => {
      const anom = Boolean(d?.anomaly);
      return `<tr class="border-t border-linea">
    <td class="p-2">${d?.method ?? 'Detector'}</td><td class="p-2 font-num">${d?.score ?? '-'}</td>
    <td class="p-2 font-semibold ${anom ? 'text-alerta' : 'text-ok'}">${anom ? 'Anomalía' : 'Normal'}</td></tr>`;
    })
    .join('');
}

function agregarAlerta(m, metodosActivos) {
  const textoMetodos = metodosActivos.length ? metodosActivos.join(', ') : 'Detección activa';
  const ul = $('alertas');
  if (ul.firstElementChild?.textContent === 'Sin alertas.') ul.innerHTML = '';
  ul.insertAdjacentHTML(
    'afterbegin',
    `<li class="rounded border-l-4 border-alerta bg-white p-2 text-sm">
    <span class="font-num">${new Date(m.ts).toLocaleTimeString('es-MX')}</span> · ${textoMetodos} · corrida ${m.runId}</li>`
  );
  while (ul.children.length > 30) ul.lastElementChild.remove();
}

function onData(raw) {
  if (!raw || typeof raw !== 'object') return;
  const m = {
    deviceId: raw.deviceId ?? 'motor-01',
    runId: raw.runId ?? 'sin-corrida',
    ts: raw.ts ?? new Date().toISOString(),
    readings: raw.readings && typeof raw.readings === 'object' ? raw.readings : {},
    units: raw.units && typeof raw.units === 'object' ? raw.units : {},
    detections: Array.isArray(raw.detections) ? raw.detections : [],
  };

  const metodosActivos = m.detections.filter((d) => Boolean(d?.anomaly)).map((d) => d?.method ?? 'Detector');
  const bad = metodosActivos.length > 0;
  const firmaActual = bad ? [...metodosActivos].sort().join('|') : '';

  $('meta').textContent = `Dispositivo ${m.deviceId} · corrida ${m.runId} · ${new Date(m.ts).toLocaleString('es-MX')}`;
  const e = $('estado');
  e.textContent = (MOCK ? '[Ejemplo] ' : '') + (bad ? 'Anomalía detectada' : 'Operación normal');
  e.className = `rounded px-4 py-2 text-lg font-semibold text-white ${bad ? 'bg-alerta' : 'bg-ok'}`;

  pintarVariables(m, bad);
  pintarDetectores(m);

  if (bad && firmaActual !== ultimaFirmaAnomalia) {
    agregarAlerta(m, metodosActivos);
  }
  ultimaFirmaAnomalia = firmaActual;
}

function onStatus(ok) {
  if (!ok) {
    const e = $('estado');
    e.textContent = 'Sin conexión con el backend';
    e.className = 'rounded px-4 py-2 text-lg font-semibold text-white bg-slate-500';
  }
}

async function cargarAlertasIniciales() {
  if (MOCK) return;
  try {
    const alertasPrevias = await fetchAlerts({ runId: $('filtroCorrida').value.trim() });
    if (alertasPrevias.length) {
      $('alertas').innerHTML = '';
      for (const item of [...alertasPrevias].reverse()) {
        const metodos = item.detections.filter((d) => Boolean(d?.anomaly)).map((d) => d?.method ?? 'Detector');
        agregarAlerta(item, metodos);
      }
    }
  } catch {
    // Si el endpoint /api/alertas aún no está activo, el stream SSE alimentará las alertas nuevas.
  }
}

async function cargarHistorial() {
  const cols = ['Fecha', 'Corrida', 'Lecturas', 'Resultado'];
  $('histHead').innerHTML = cols.map((c) => `<th class="p-2">${c}</th>`).join('');
  try {
    const rows = await fetchHistory({
      runId: $('filtroCorrida').value.trim(),
      soloAnomalias: $('soloAnomalias').checked,
    });
    const lista = Array.isArray(rows) ? rows : [];
    $('histBody').innerHTML = lista.length
      ? lista
          .map((raw) => {
            const m = {
              ts: raw?.ts ?? new Date().toISOString(),
              runId: raw?.runId ?? 'sin-corrida',
              readings: raw?.readings && typeof raw.readings === 'object' ? raw.readings : {},
              units: raw?.units && typeof raw.units === 'object' ? raw.units : {},
              detections: Array.isArray(raw?.detections) ? raw.detections : [],
            };
            const bad = m.detections.some((d) => Boolean(d?.anomaly));
            const lect = Object.entries(m.readings)
              .map(([k, v]) => `${k}: ${v} ${m.units[k] ?? ''}`.trim())
              .join(' · ');
            return `<tr class="border-t border-linea"><td class="p-2 font-num">${new Date(m.ts).toLocaleString('es-MX')}</td><td class="p-2">${m.runId}</td><td class="p-2">${lect || 'Sin lecturas'}</td><td class="p-2 font-semibold ${bad ? 'text-alerta' : 'text-ok'}">${bad ? 'Anomalía' : 'Normal'}</td></tr>`;
          })
          .join('')
      : `<tr><td class="p-2 text-slate-500" colspan="4">No hay registros con ese filtro.</td></tr>`;
  } catch (err) {
    $('histBody').innerHTML = `<tr><td class="p-2 text-alerta" colspan="4">${err.message}. Revisa que el backend esté en marcha.</td></tr>`;
  }
}

$('recargar').addEventListener('click', cargarHistorial);
connect(onData, onStatus);
cargarAlertasIniciales();
cargarHistorial();

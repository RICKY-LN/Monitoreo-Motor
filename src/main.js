import './style.css';
import { connect, fetchHistory, MOCK } from './api.js';

if (MOCK) { $b('bannerEjemplo').hidden = false; document.title = '[EJEMPLO] Monitoreo de motor'; }
function $b(id) { return document.getElementById(id); }

const $ = (id) => document.getElementById(id);
const series = {}; // variable -> últimos valores
const MAX = 60;
let ultimaAnomalia = false;

function sparkline(vals, bad) {
  if (vals.length < 2) return '';
  const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
  const pts = vals.map((v, i) => `${(i / (MAX - 1)) * 200},${40 - ((v - min) / span) * 36 - 2}`).join(' ');
  return `<svg viewBox="0 0 200 40" class="h-10 w-full" role="img" aria-label="Tendencia"><polyline fill="none" stroke="${bad ? '#C2410C' : '#0F766E'}" stroke-width="2" points="${pts}"/></svg>`;
}

function pintarVariables(m, bad) {
  $('variables').innerHTML = Object.entries(m.readings).map(([k, v]) => {
    (series[k] ||= []).push(v); if (series[k].length > MAX) series[k].shift();
    return `<article class="rounded border border-linea bg-white p-4">
      <h3 class="text-sm capitalize text-slate-600">${k}</h3>
      <p class="font-num text-3xl">${v} <span class="text-base text-slate-500">${m.units?.[k] ?? ''}</span></p>
      ${sparkline(series[k], bad)}</article>`;
  }).join('');
}

function pintarDetectores(m) {
  $('detectores').innerHTML = m.detections.map((d) => `<tr class="border-t border-linea">
    <td class="p-2">${d.method}</td><td class="p-2 font-num">${d.score}</td>
    <td class="p-2 font-semibold ${d.anomaly ? 'text-alerta' : 'text-ok'}">${d.anomaly ? 'Anomalía' : 'Normal'}</td></tr>`).join('');
}

function agregarAlerta(m) {
  const metodos = m.detections.filter((d) => d.anomaly).map((d) => d.method).join(', ');
  const ul = $('alertas');
  if (ul.firstElementChild?.textContent === 'Sin alertas.') ul.innerHTML = '';
  ul.insertAdjacentHTML('afterbegin', `<li class="rounded border-l-4 border-alerta bg-white p-2 text-sm">
    <span class="font-num">${new Date(m.ts).toLocaleTimeString('es-MX')}</span> · ${metodos} · corrida ${m.runId}</li>`);
  while (ul.children.length > 30) ul.lastElementChild.remove();
}

function onData(m) {
  const bad = m.detections.some((d) => d.anomaly);
  $('meta').textContent = `Dispositivo ${m.deviceId} · corrida ${m.runId} · ${new Date(m.ts).toLocaleString('es-MX')}`;
  const e = $('estado');
  e.textContent = (MOCK ? '[Ejemplo] ' : '') + (bad ? 'Anomalía detectada' : 'Operación normal');
  e.className = `rounded px-4 py-2 text-lg font-semibold text-white ${bad ? 'bg-alerta' : 'bg-ok'}`;
  pintarVariables(m, bad);
  pintarDetectores(m);
  if (bad && !ultimaAnomalia) agregarAlerta(m);
  ultimaAnomalia = bad;
}

function onStatus(ok) {
  if (!ok) { const e = $('estado'); e.textContent = 'Sin conexión con el backend'; e.className = 'rounded px-4 py-2 text-lg font-semibold text-white bg-slate-500'; }
}

async function cargarHistorial() {
  const cols = ['Fecha', 'Corrida', 'Lecturas', 'Resultado'];
  $('histHead').innerHTML = cols.map((c) => `<th class="p-2">${c}</th>`).join('');
  try {
    const rows = await fetchHistory({ runId: $('filtroCorrida').value.trim(), soloAnomalias: $('soloAnomalias').checked });
    $('histBody').innerHTML = rows.length ? rows.map((m) => {
      const bad = m.detections.some((d) => d.anomaly);
      const lect = Object.entries(m.readings).map(([k, v]) => `${k}: ${v} ${m.units?.[k] ?? ''}`).join(' · ');
      return `<tr class="border-t border-linea"><td class="p-2 font-num">${new Date(m.ts).toLocaleString('es-MX')}</td><td class="p-2">${m.runId}</td><td class="p-2">${lect}</td><td class="p-2 font-semibold ${bad ? 'text-alerta' : 'text-ok'}">${bad ? 'Anomalía' : 'Normal'}</td></tr>`;
    }).join('') : `<tr><td class="p-2 text-slate-500" colspan="4">No hay registros con ese filtro.</td></tr>`;
  } catch (err) {
    $('histBody').innerHTML = `<tr><td class="p-2 text-alerta" colspan="4">${err.message}. Revisa que el backend esté en marcha.</td></tr>`;
  }
}

$('recargar').addEventListener('click', cargarHistorial);
connect(onData, onStatus);
cargarHistorial();

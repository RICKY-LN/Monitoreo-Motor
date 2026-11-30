/**
 * comparacion_metodos.js
 * Comparación: Umbrales Fijos vs Z-Score
 * Ejecutar con: node evaluacion/comparacion_metodos.js
 */

const fs = require('fs');
const path = require('path');
const { evaluarTelemetria, CONFIG } = require('../backend/detectorService.js');

console.log('═'.repeat(70));
console.log('📊 EVALUACIÓN COMPARATIVA — DETECCIÓN DE ANOMALÍAS');
console.log('═'.repeat(70));
console.log(`Fecha: ${new Date().toLocaleString('es-MX')}`);
console.log();
console.log('MÉTODO 1: Umbrales Fijos');
console.log(`  Corriente: ${CONFIG.umbralesFijos.corriente.min} - ${CONFIG.umbralesFijos.corriente.max} A`);
console.log(`  Temperatura: ${CONFIG.umbralesFijos.temperatura.min} - ${CONFIG.umbralesFijos.temperatura.max}°C`);
console.log(`  Vibración RMS: ${CONFIG.umbralesFijos.vibracionRMS.min} - ${CONFIG.umbralesFijos.vibracionRMS.max} g`);
console.log(`  Flujo: ${CONFIG.umbralesFijos.flujo.min} - ${CONFIG.umbralesFijos.flujo.max} L/min`);
console.log();
console.log('MÉTODO 2: Z-Score (ventana móvil)');
console.log(`  Factor Z: ${CONFIG.desviacion.factorZ}σ | Muestras mínimas: ${CONFIG.desviacion.minMuestras}`);
console.log();

const rutaDatos = path.join(__dirname, 'datos_corridas.json');
const datos = JSON.parse(fs.readFileSync(rutaDatos, 'utf8'));
console.log(`📂 Corridas evaluadas: ${datos.corridas.length}`);
console.log();

function esAnomalia(etiqueta) {
  return etiqueta.includes('ANOMALIA');
}

function evaluarMetodo(nombre, funcionDetector, datosCorridas) {
  let VP = 0, VN = 0, FP = 0, FN = 0;
  let latenciaTotal = 0;

  for (const corrida of datosCorridas) {
    const inicio = process.hrtime();
    const resultado = funcionDetector(corrida.lectura, corrida.ventanaPrevia);
    const fin = process.hrtime(inicio);
    const latenciaMs = fin[0] * 1000 + fin[1] / 1000000;
    latenciaTotal += latenciaMs;

    const detectoAnomalia = resultado !== null;
    const esAnomaliaReal = esAnomalia(corrida.etiqueta_real);

    if (esAnomaliaReal && detectoAnomalia) VP++;
    else if (!esAnomaliaReal && !detectoAnomalia) VN++;
    else if (!esAnomaliaReal && detectoAnomalia) FP++;
    else if (esAnomaliaReal && !detectoAnomalia) FN++;
  }

  const total = VP + VN + FP + FN;
  const precision = VP + FP > 0 ? VP / (VP + FP) : 0;
  const recall = VP + FN > 0 ? VP / (VP + FN) : 0;
  const f1 = precision + recall > 0 ? 2 * (precision * recall) / (precision + recall) : 0;

  return {
    nombre, VP, VN, FP, FN,
    precision: precision.toFixed(4),
    recall: recall.toFixed(4),
    f1: f1.toFixed(4),
    latenciaPromedioMs: (latenciaTotal / total).toFixed(4)
  };
}

function metodoSoloUmbrales(lectura, ventana) {
  const resultadoCompleto = evaluarTelemetria(lectura, ventana);
  if (!resultadoCompleto) return null;
  const alertasUmbrales = resultadoCompleto.alertasDetalladas.filter(
    a => a.tipo === 'UMBRAL_EXCEDIDO' || a.tipo === 'SENSOR_FALLANDO'
  );
  return alertasUmbrales.length > 0 ? { alertasDetalladas: alertasUmbrales } : null;
}

function metodoSoloZScore(lectura, ventana) {
  const resultadoCompleto = evaluarTelemetria(lectura, ventana);
  if (!resultadoCompleto) return null;
  const alertasZ = resultadoCompleto.alertasDetalladas.filter(
    a => a.tipo === 'DESVIACION_ESTADISTICA'
  );
  return alertasZ.length > 0 ? { alertasDetalladas: alertasZ } : null;
}

const resumenUmbrales = evaluarMetodo('Umbrales Fijos', metodoSoloUmbrales, datos.corridas);
const resumenZScore = evaluarMetodo('Z-Score', metodoSoloZScore, datos.corridas);

console.log('═'.repeat(70));
console.log('📋 RESUMEN DE RESULTADOS');
console.log('═'.repeat(70));

console.log('\n🔹 UMBRALES FIJOS');
console.log(`  VP: ${resumenUmbrales.VP}  VN: ${resumenUmbrales.VN}  FP: ${resumenUmbrales.FP}  FN: ${resumenUmbrales.FN}`);
console.log(`  Precisión: ${resumenUmbrales.precision} | Recall: ${resumenUmbrales.recall} | F1: ${resumenUmbrales.f1}`);
console.log(`  Latencia promedio: ${resumenUmbrales.latenciaPromedioMs} ms`);

console.log('\n🔹 Z-SCORE');
console.log(`  VP: ${resumenZScore.VP}  VN: ${resumenZScore.VN}  FP: ${resumenZScore.FP}  FN: ${resumenZScore.FN}`);
console.log(`  Precisión: ${resumenZScore.precision} | Recall: ${resumenZScore.recall} | F1: ${resumenZScore.f1}`);
console.log(`  Latencia promedio: ${resumenZScore.latenciaPromedioMs} ms`);

console.log('\n══════════════════════════════════════════════════════════════');
console.log('✅ Ejecución completada. Resultados reproducibles desde datos guardados.');
console.log('══════════════════════════════════════════════════════════════');

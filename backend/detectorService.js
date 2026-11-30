/**
 * detectorService.js
 * Detector de anomalías — ESP-32 Bomba de agua
 * Variables: Corriente, Temperatura, Vibración RMS, Flujo
 */

const CONFIG = {
  umbralesFijos: {
    corriente: { min: 0.1, max: 1.5, unidad: "A", descripcion: "Corriente" },
    temperatura: { min: 10, max: 85, unidad: "°C", descripcion: "Temperatura" },
    vibracionRMS: { min: 0, max: 3.0, unidad: "g", descripcion: "Vibración RMS" },
    flujo: { min: 50, max: 350, unidad: "L/min", descripcion: "Flujo" }
  },
  desviacion: { factorZ: 2.5, minMuestras: 4 }
};

function evaluarTelemetria(lecturaActual, ventanaHistorica = []) {
  const alertas = [];

  // Sensor de temperatura fallando
  if (lecturaActual.temperatura === "ERROR DE SENSOR" || 
      lecturaActual.temperatura === null || 
      lecturaActual.temperatura === undefined) {
    alertas.push({
      tipo: 'SENSOR_FALLANDO', severidad: 'ADVERTENCIA', campo: 'temperatura',
      valor: 'ERROR DE SENSOR', mensaje: '⚠️ SENSOR DE TEMPERATURA DESCONECTADO O FALLANDO'
    });
  }
  // Revisar umbral de temperatura
  else if (typeof lecturaActual.temperatura === 'number') {
    const rango = CONFIG.umbralesFijos.temperatura;
    if (lecturaActual.temperatura < rango.min || lecturaActual.temperatura > rango.max) {
      alertas.push({
        tipo: 'UMBRAL_EXCEDIDO', severidad: 'CRITICO', campo: 'temperatura',
        valor: lecturaActual.temperatura, unidad: rango.unidad,
        rangoPermitido: `${rango.min} - ${rango.max} ${rango.unidad}`,
        mensaje: `🌡️ TEMPERATURA: ${lecturaActual.temperatura}${rango.unidad} — FUERA DE RANGO SEGURO`
      });
    }
  }

  // Corriente
  if (typeof lecturaActual.corriente === 'number') {
    const rango = CONFIG.umbralesFijos.corriente;
    if (lecturaActual.corriente < rango.min || lecturaActual.corriente > rango.max) {
      alertas.push({
        tipo: 'UMBRAL_EXCEDIDO', severidad: lecturaActual.corriente > rango.max ? 'CRITICO' : 'ADVERTENCIA',
        campo: 'corriente', valor: lecturaActual.corriente, unidad: rango.unidad,
        rangoPermitido: `${rango.min} - ${rango.max} ${rango.unidad}`,
        mensaje: `⚡ CORRIENTE: ${lecturaActual.corriente}${rango.unidad} — ${lecturaActual.corriente > rango.max ? 'SOBRECARGA' : 'VALOR BAJO'}`
      });
    }
  }

  // Vibración RMS
  if (typeof lecturaActual.vibracionRMS === 'number') {
    const rango = CONFIG.umbralesFijos.vibracionRMS;
    if (lecturaActual.vibracionRMS > rango.max) {
      alertas.push({
        tipo: 'UMBRAL_EXCEDIDO', severidad: lecturaActual.vibracionRMS > rango.max * 1.5 ? 'CRITICO' : 'ADVERTENCIA',
        campo: 'vibracionRMS', valor: lecturaActual.vibracionRMS, unidad: rango.unidad,
        rangoPermitido: `≤ ${rango.max} ${rango.unidad}`,
        mensaje: `📳 VIBRACIÓN: ${lecturaActual.vibracionRMS}${rango.unidad} — ${lecturaActual.vibracionRMS > rango.max * 1.5 ? 'EXCESIVA — REVISAR BOMBA' : 'NIVEL ELEVADO'}`
      });
    }
  }

  // Flujo
  if (typeof lecturaActual.flujo === 'number') {
    const rango = CONFIG.umbralesFijos.flujo;
    if (lecturaActual.flujo < rango.min || lecturaActual.flujo > rango.max) {
      alertas.push({
        tipo: 'UMBRAL_EXCEDIDO', severidad: lecturaActual.flujo < rango.min ? 'ADVERTENCIA' : 'CRITICO',
        campo: 'flujo', valor: lecturaActual.flujo, unidad: rango.unidad,
        rangoPermitido: `${rango.min} - ${rango.max} ${rango.unidad}`,
        mensaje: `💧 FLUJO: ${lecturaActual.flujo} ${rango.unidad} — ${lecturaActual.flujo < rango.min ? 'CAUDAL BAJO — REVISAR TUBERÍA' : 'CAUDAL EXCESIVO'}`
      });
    }
  }

  // Z-Score — Desviación estadística
  if (ventanaHistorica.length >= CONFIG.desviacion.minMuestras) {
    for (const campo of ['corriente', 'vibracionRMS', 'flujo']) {
      const valorActual = lecturaActual[campo];
      if (typeof valorActual !== 'number') continue;

      const valoresHistoricos = ventanaHistorica.map(d => d[campo]).filter(v => typeof v === 'number');
      if (valoresHistoricos.length < 3) continue;

      const media = valoresHistoricos.reduce((sum, v) => sum + v, 0) / valoresHistoricos.length;
      const sumaCuadrados = valoresHistoricos.reduce((sum, v) => sum + Math.pow(v - media, 2), 0);
      const desvStd = Math.sqrt(sumaCuadrados / valoresHistoricos.length);

      if (desvStd === 0) continue;

      const zScore = Math.abs((valorActual - media) / desvStd);

      if (zScore > CONFIG.desviacion.factorZ) {
        const nombres = { corriente: 'Corriente', vibracionRMS: 'Vibración', flujo: 'Flujo' };
        alertas.push({
          tipo: 'DESVIACION_ESTADISTICA', severidad: 'ADVERTENCIA', campo,
          valor: valorActual, unidad: CONFIG.umbralesFijos[campo].unidad,
          promedioHistorico: parseFloat(media.toFixed(4)), zScore: parseFloat(zScore.toFixed(2)),
          mensaje: `📊 ${nombres[campo]}: ${valorActual} se desvía ${zScore.toFixed(2)}σ del promedio (${media.toFixed(4)})`
        });
      }
    }
  }

  // Resultado final
  if (alertas.length > 0) {
    const nivelMaximo = alertas.some(a => a.severidad === 'CRITICO') ? 'CRITICO' : 'ADVERTENCIA';
    return {
      nivel: nivelMaximo, origen: 'DETECTOR_ESP32', totalAlertas: alertas.length,
      alertasDetalladas: alertas, fechaEvaluacion: new Date().toISOString()
    };
  }
  return null;
}

module.exports = { evaluarTelemetria, CONFIG };

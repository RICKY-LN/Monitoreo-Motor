import './style.css'
import Chart from 'chart.js/auto'

const API_URL = 'http://localhost:3000/api'

const graficas = {}
let consultando = false
let medicionesActuales = []

// ==========================================
// UMBRALES DE DETECCION
// ==========================================

const UMBRALES = {
  corriente: 1.20,
  temperatura: 45,
  flujo: 0.50
}

// ==========================================
// ESTRUCTURA PRINCIPAL
// ==========================================

document.querySelector('#app').innerHTML = `
<div class="min-h-screen bg-slate-950 text-slate-100 lg:flex">

  <!-- MENU LATERAL -->
  <aside class="w-full border-b border-slate-800 bg-slate-900 lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">

    <div class="border-b border-slate-800 px-6 py-6">
      <h1 class="text-2xl font-extrabold tracking-wide">
        MOTOR<span class="text-cyan-400">MONITOR</span>
      </h1>
      <p class="mt-2 text-xs text-slate-500">
        Sistema de monitoreo industrial
      </p>
    </div>

    <nav class="flex gap-2 overflow-x-auto p-4 lg:flex-1 lg:flex-col">

      <button data-section="resumen"
        class="nav-btn flex shrink-0 items-center gap-3 rounded-lg bg-cyan-500/10 px-4 py-3 text-left text-sm font-semibold text-cyan-400 lg:w-full">
        <span>⌂</span> Resumen
      </button>

      <button data-section="sensores"
        class="nav-btn flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-slate-400 hover:bg-slate-800 lg:w-full">
        <span>◉</span> Sensores
      </button>

      <button data-section="alertas"
        class="nav-btn flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-slate-400 hover:bg-slate-800 lg:w-full">
        <span>⚠</span> Alertas
      </button>

      <button data-section="graficas"
        class="nav-btn flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-slate-400 hover:bg-slate-800 lg:w-full">
        <span>▥</span> Gráficas
      </button>

      <button data-section="historial"
        class="nav-btn flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-slate-400 hover:bg-slate-800 lg:w-full">
        <span>▤</span> Historial
      </button>

      <button data-section="sistema"
        class="nav-btn flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-slate-400 hover:bg-slate-800 lg:w-full">
        <span>⚙</span> Sistema
      </button>

    </nav>

    <div class="hidden border-t border-slate-800 p-5 lg:block">
      <p class="text-xs text-slate-500">DISPOSITIVO</p>
      <p class="mt-2 font-semibold">ESP32 DevKit V1</p>
      <p class="mt-1 text-xs text-slate-500">Monitoreo de motor</p>
    </div>

  </aside>

  <!-- AREA PRINCIPAL -->
  <div class="min-w-0 flex-1 lg:ml-64">

    <!-- BARRA SUPERIOR -->
    <header class="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/95 px-6 py-4 backdrop-blur">
      <div>
        <p class="text-xs text-slate-500">CENTRO DE CONTROL</p>
        <h2 id="tituloPagina" class="mt-1 text-lg font-bold">
          Resumen general
        </h2>
      </div>

      <div class="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2">
        <span id="conexion" class="h-2.5 w-2.5 rounded-full bg-yellow-400"></span>
        <span id="conexionTexto" class="text-xs font-semibold text-yellow-400">
          Conectando...
        </span>
      </div>
    </header>

    <main class="mx-auto max-w-7xl space-y-7 p-5 md:p-8">

      <!-- ================================== -->
      <!-- RESUMEN GENERAL -->
      <!-- ================================== -->

      <section id="seccion-resumen" class="seccion space-y-8">

        <div class="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40 p-7 md:p-9">
          <div class="relative z-10">
            <div class="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-cyan-400">
              <span class="h-2 w-2 rounded-full bg-cyan-400"></span>
              CENTRO DE MONITOREO INDUSTRIAL
            </div>

            <h2 class="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">
              Resumen general
            </h2>

            <p class="mt-3 max-w-xl text-sm leading-6 text-slate-400">
              Supervisión del comportamiento del motor mediante sensores
              conectados al sistema de monitoreo en tiempo real.
            </p>

            <div class="mt-6 flex flex-wrap items-center gap-3">
              <span class="rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-300">
                ESP32 DEVKIT V1
              </span>
              <span class="rounded-lg border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs text-slate-300">
                Monitoreo en tiempo real
              </span>
            </div>
          </div>

          <div class="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl"></div>
          <div class="pointer-events-none absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl"></div>
        </div>

        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 class="text-lg font-bold">Indicadores principales</h3>
            <p class="mt-1 text-sm text-slate-500">
              Lecturas actuales de los sensores.
            </p>
          </div>
          <span class="text-xs text-slate-500">
            Actualización cada 3 segundos
          </span>
        </div>

        <!-- TARJETAS DE SENSORES -->
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <article class="group rounded-2xl border border-cyan-500/20 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-cyan-400/50">
            <div class="flex items-center justify-between">
              <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-xl text-cyan-400">⚡</div>
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">ACS712</span>
            </div>
            <p class="mt-5 text-sm text-slate-400">Corriente eléctrica</p>
            <p id="resCorriente" class="mt-2 text-3xl font-extrabold text-cyan-400">--</p>
            <div class="mt-5 border-t border-slate-800 pt-3">
              <p class="text-xs text-slate-500">Consumo eléctrico del motor</p>
            </div>
          </article>

          <!-- TEMPERATURA DHT11 -->
          <article class="group rounded-2xl border border-orange-500/20 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-orange-400/50">
            <div class="flex items-center justify-between">
              <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10 text-xl text-orange-400">🌡</div>
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">DHT11</span>
            </div>
            <p class="mt-5 text-sm text-slate-400">Temperatura</p>
            <p id="resTemperatura" class="mt-2 text-3xl font-extrabold text-orange-400">--</p>
            <div class="mt-5 border-t border-slate-800 pt-3">
              <p class="text-xs text-slate-500">Temperatura ambiental</p>
            </div>
          </article>

          <!-- HUMEDAD DHT11 -->
          <article class="group rounded-2xl border border-blue-500/20 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-blue-400/50">
            <div class="flex items-center justify-between">
              <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-xl text-blue-400">💧</div>
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">DHT11</span>
            </div>
            <p class="mt-5 text-sm text-slate-400">Humedad</p>
            <p id="resHumedad" class="mt-2 text-3xl font-extrabold text-blue-400">--</p>
            <div class="mt-5 border-t border-slate-800 pt-3">
              <p class="text-xs text-slate-500">Humedad relativa</p>
            </div>
          </article>

          <!-- DISTANCIA HC-SR04 -->
          <article class="group rounded-2xl border border-purple-500/20 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-purple-400/50">
            <div class="flex items-center justify-between">
              <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-xl text-purple-400">📏</div>
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">HC-SR04</span>
            </div>
            <p class="mt-5 text-sm text-slate-400">Distancia</p>
            <p id="resDistancia" class="mt-2 text-3xl font-extrabold text-purple-400">--</p>
            <div class="mt-5 border-t border-slate-800 pt-3">
              <p class="text-xs text-slate-500">Distancia medida</p>
            </div>
          </article>

          <article class="group rounded-2xl border border-emerald-500/20 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-emerald-400/50">
            <div class="flex items-center justify-between">
              <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-xl text-emerald-400">💧</div>
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">FLUJO</span>
            </div>
            <p class="mt-5 text-sm text-slate-400">Flujo de agua</p>
            <p id="resFlujo" class="mt-2 text-3xl font-extrabold text-emerald-400">--</p>
            <div class="mt-5 border-t border-slate-800 pt-3">
              <p class="text-xs text-slate-500">Caudal registrado</p>
            </div>
          </article>

        </div>

        <!-- ESTADO Y ACTUALIZACION -->
        <div class="grid gap-5 lg:grid-cols-3">

          <article class="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
            <div class="flex items-center justify-between gap-3">
              <div>
                <h3 class="font-bold">Estado del motor</h3>
                <p class="mt-1 text-sm text-slate-500">Última información recibida del ESP32.</p>
              </div>
              <span class="rounded-lg bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-400">DISPOSITIVO</span>
            </div>

            <div class="mt-7 flex flex-wrap items-center justify-between gap-5">
              <div class="flex items-center gap-4">
                <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-2xl text-emerald-400">●</div>
                <div>
                  <p id="estadoMotor" class="text-2xl font-extrabold text-emerald-400">--</p>
                  <p class="mt-1 text-sm text-slate-500">Dispositivo: <span id="dispositivo">--</span></p>
                </div>
              </div>

              <div class="min-w-36 rounded-xl border border-slate-700 bg-slate-800/70 p-4">
                <p class="text-xs text-slate-400">Total de mediciones</p>
                <p id="total" class="mt-2 text-3xl font-extrabold text-cyan-400">0</p>
                <p class="mt-1 text-xs text-slate-500">Registros almacenados</p>
              </div>
            </div>
          </article>

          <article class="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-xl text-blue-400">◷</div>
            <h3 class="mt-4 font-bold">Última actualización</h3>
            <p id="actualizacion" class="mt-3 text-xl font-extrabold text-cyan-400">Esperando datos...</p>
            <p class="mt-2 text-xs text-slate-500">Consulta automática cada 3 segundos.</p>
          </article>

        </div>

        <!-- GRAFICA PRINCIPAL -->
        <article class="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="flex items-center gap-2">
                <span class="h-2 w-2 rounded-full bg-cyan-400"></span>
                <p class="text-xs font-bold uppercase tracking-widest text-cyan-400">Monitoreo</p>
              </div>
              <h3 class="mt-2 text-lg font-bold">Comportamiento del motor</h3>
              <p class="mt-1 text-sm text-slate-500">Evolución reciente de la corriente eléctrica.</p>
            </div>

            <button data-section="graficas"
              class="nav-btn rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3 text-sm font-semibold text-cyan-400 transition hover:bg-cyan-500/20">
              Ver análisis completo →
            </button>
          </div>

          <div class="relative mt-6 h-72">
            <canvas id="graficaResumen"></canvas>
          </div>
        </article>

        <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-5 py-4">
          <p class="text-xs text-slate-400">MOTOR MONITOR · Sistema de supervisión industrial</p>
          <p class="text-xs text-slate-500">ESP32 + MQTT + Node.js + MongoDB</p>
        </div>

      </section>

      <!-- ================================== -->
      <!-- SENSORES -->
      <!-- ================================== -->

      <section id="seccion-sensores" class="seccion hidden space-y-7">

        <div>
          <h2 class="text-3xl font-bold">Sensores</h2>
          <p class="mt-2 text-sm text-slate-400">Información detallada de las variables medidas.</p>
        </div>

        <div class="grid gap-5 md:grid-cols-2">

          <article class="rounded-xl border border-cyan-500/20 bg-slate-900 p-6">
            <p class="text-sm text-slate-400">ACS712</p>
            <h3 class="mt-2 text-lg font-bold">Corriente eléctrica</h3>
            <p id="senCorriente" class="mt-6 text-4xl font-bold text-cyan-400">--</p>
            <p class="mt-3 text-sm text-slate-500">Unidad: Amperios (A)</p>
          </article>

          <!-- TEMPERATURA -->
          <article class="rounded-xl border border-orange-500/20 bg-slate-900 p-6">
            <p class="text-sm text-slate-400">DHT11</p>
            <h3 class="mt-2 text-lg font-bold">Temperatura</h3>
            <p id="senTemperatura" class="mt-6 text-4xl font-bold text-orange-400">--</p>
            <p class="mt-3 text-sm text-slate-500">Unidad: Grados Celsius (°C)</p>
          </article>

          <!-- HUMEDAD -->
          <article class="rounded-xl border border-blue-500/20 bg-slate-900 p-6">
            <p class="text-sm text-slate-400">DHT11</p>
            <h3 class="mt-2 text-lg font-bold">Humedad relativa</h3>
            <p id="senHumedad" class="mt-6 text-4xl font-bold text-blue-400">--</p>
            <p class="mt-3 text-sm text-slate-500">Unidad: Porcentaje (%)</p>
          </article>

          <!-- DISTANCIA -->
          <article class="rounded-xl border border-purple-500/20 bg-slate-900 p-6">
            <p class="text-sm text-slate-400">HC-SR04</p>
            <h3 class="mt-2 text-lg font-bold">Distancia</h3>
            <p id="senDistancia" class="mt-6 text-4xl font-bold text-purple-400">--</p>
            <p class="mt-3 text-sm text-slate-500">Unidad: Centímetros (cm)</p>
          </article>

          <article class="rounded-xl border border-emerald-500/20 bg-slate-900 p-6">
            <p class="text-sm text-slate-400">Sensor de flujo</p>
            <h3 class="mt-2 text-lg font-bold">Caudal de agua</h3>
            <p id="senFlujo" class="mt-6 text-4xl font-bold text-emerald-400">--</p>
            <p class="mt-3 text-sm text-slate-500">Unidad: Litros por minuto (L/min)</p>
          </article>

        </div>

        <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 class="font-bold">Información de medición</h3>
          <p class="mt-2 text-sm text-slate-400">
            Los valores se reciben desde el ESP32 mediante MQTT y son almacenados en MongoDB a través del backend.
          </p>
        </article>

      </section>

      <!-- ================================== -->
      <!-- ALERTAS INTELIGENTES -->
      <!-- ================================== -->

      <section id="seccion-alertas" class="seccion hidden space-y-7">

        <div>
          <h2 class="text-3xl font-bold">Alertas inteligentes</h2>
          <p class="mt-2 text-sm text-slate-400">
            Supervisión automática de las variables del motor para identificar posibles anomalías.
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-3">

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p class="text-sm text-slate-400">Alertas detectadas</p>
            <p id="totalAlertas" class="mt-3 text-3xl font-bold text-red-400">0</p>
          </article>

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p class="text-sm text-slate-400">Variables normales</p>
            <p id="variablesNormales" class="mt-3 text-3xl font-bold text-emerald-400">0</p>
          </article>

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p class="text-sm text-slate-400">Sensores sin lectura</p>
            <p id="sensoresSinLectura" class="mt-3 text-3xl font-bold text-yellow-400">0</p>
          </article>

        </div>

        <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 class="font-bold">Estado de supervisión</h3>
          <p id="estadoAlertas" class="mt-3 text-lg font-bold text-slate-300">
            Esperando mediciones...
          </p>
          <p id="descripcionAlertas" class="mt-2 text-sm text-slate-400">
            Las alertas se actualizarán automáticamente.
          </p>
        </article>

        <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">

          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="font-bold">Análisis de sensores</h3>
              <p class="mt-1 text-sm text-slate-500">
                Comparación de las mediciones con los límites configurados.
              </p>
            </div>

            <span class="rounded-lg bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-400">
              ANÁLISIS AUTOMÁTICO
            </span>
          </div>

          <div id="listaAlertas" class="mt-6 space-y-3">
            <p class="text-sm text-slate-500">Esperando datos...</p>
          </div>

        </article>

        <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">

          <h3 class="font-bold">Límites de referencia</h3>

          <p class="mt-2 text-sm text-slate-400">
            Valores iniciales de supervisión. Deben calibrarse de acuerdo con el funcionamiento real del motor.
          </p>

          <div class="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div class="rounded-lg bg-slate-800 p-4">
              <p class="text-sm text-slate-400">Corriente máxima</p>
              <p class="mt-2 text-xl font-bold text-cyan-400">1.20 A</p>
            </div>

            <div class="rounded-lg bg-slate-800 p-4">
              <p class="text-sm text-slate-400">Temperatura máxima</p>
              <p class="mt-2 text-xl font-bold text-orange-400">45 °C</p>
            </div>

            <div class="rounded-lg bg-slate-800 p-4">
              <p class="text-sm text-slate-400">Humedad</p>
              <p class="mt-2 text-xl font-bold text-blue-400">Informativa</p>
            </div>

            <div class="rounded-lg bg-slate-800 p-4">
              <p class="text-sm text-slate-400">Distancia</p>
              <p class="mt-2 text-xl font-bold text-purple-400">Informativa</p>
            </div>

            <div class="rounded-lg bg-slate-800 p-4">
              <p class="text-sm text-slate-400">Flujo mínimo</p>
              <p class="mt-2 text-xl font-bold text-emerald-400">0.50 L/min</p>
            </div>

          </div>
        </article>

      </section>

      <!-- ================================== -->
      <!-- GRAFICAS -->
      <!-- ================================== -->

      <section id="seccion-graficas" class="seccion hidden space-y-7">

        <div>
          <h2 class="text-3xl font-bold">Análisis gráfico</h2>
          <p class="mt-2 text-sm text-slate-400">Comportamiento histórico de las variables del motor.</p>
        </div>

        <div class="grid gap-5 xl:grid-cols-2">

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 class="font-semibold text-cyan-400">Corriente eléctrica (A)</h3>
            <div class="relative mt-5 h-72">
              <canvas id="graficaCorriente"></canvas>
            </div>
          </article>

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 class="font-semibold text-orange-400">Temperatura (°C)</h3>
            <div class="relative mt-5 h-72">
              <canvas id="graficaTemperatura"></canvas>
            </div>
          </article>

          <!-- HUMEDAD -->
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 class="font-semibold text-blue-400">Humedad relativa (%)</h3>
            <div class="relative mt-5 h-72">
              <canvas id="graficaHumedad"></canvas>
            </div>
          </article>

          <!-- DISTANCIA -->
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 class="font-semibold text-purple-400">Distancia (cm)</h3>
            <div class="relative mt-5 h-72">
              <canvas id="graficaDistancia"></canvas>
            </div>
          </article>

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 class="font-semibold text-emerald-400">Flujo de agua (L/min)</h3>
            <div class="relative mt-5 h-72">
              <canvas id="graficaFlujo"></canvas>
            </div>
          </article>

        </div>

      </section>

      <!-- ================================== -->
      <!-- HISTORIAL -->
      <!-- ================================== -->

      <section id="seccion-historial" class="seccion hidden space-y-7">

        <div>
          <h2 class="text-3xl font-bold">Historial de mediciones</h2>
          <p class="mt-2 text-sm text-slate-400">
            Registros almacenados en la base de datos MongoDB.
          </p>
        </div>

        <article class="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">

          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5">
            <div>
              <h3 class="font-bold">Registro de lecturas</h3>
              <p class="mt-1 text-xs text-slate-500">Últimas 10 mediciones recibidas</p>
            </div>

            <span id="totalHistorial" class="text-sm text-cyan-400">0 registros</span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full min-w-[900px] text-left text-sm">
              <thead class="bg-slate-800 text-xs uppercase text-slate-400">
                <tr>
                  <th class="px-5 py-4">Fecha</th>
                  <th class="px-5 py-4">Corriente</th>
                  <th class="px-5 py-4">Temperatura</th>
                  <th class="px-5 py-4">Humedad</th>
                  <th class="px-5 py-4">Distancia</th>
                  <th class="px-5 py-4">Flujo</th>
                </tr>
              </thead>
              <tbody id="tablaMediciones" class="divide-y divide-slate-800">
                <tr>
                  <td colspan="6" class="p-6 text-center text-slate-500">Cargando registros...</td>
                </tr>
              </tbody>
            </table>
          </div>

        </article>

      </section>

      <!-- ================================== -->
      <!-- SISTEMA -->
      <!-- ================================== -->

      <section id="seccion-sistema" class="seccion hidden space-y-7">

        <div>
          <h2 class="text-3xl font-bold">Información del sistema</h2>
          <p class="mt-2 text-sm text-slate-400">
            Componentes y tecnologías que integran el proyecto.
          </p>
        </div>

        <div class="grid gap-5 md:grid-cols-2">

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p class="text-xs font-bold uppercase text-cyan-400">Hardware</p>
            <h3 class="mt-2 text-lg font-bold">ESP32 DevKit V1</h3>
            <p class="mt-3 text-sm text-slate-400">
              Microcontrolador ESP32 DevKit V1 conectado a los sensores
              ACS712, DHT11, HC-SR04 y sensor de flujo de agua para
              obtener mediciones del funcionamiento del motor.
            </p>
          </article>

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p class="text-xs font-bold uppercase text-cyan-400">Comunicación</p>
            <h3 class="mt-2 text-lg font-bold">MQTT / Mosquitto</h3>
            <p class="mt-3 text-sm text-slate-400">
              Protocolo utilizado para transmitir las lecturas del ESP32 al backend.
            </p>
          </article>

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p class="text-xs font-bold uppercase text-cyan-400">Backend</p>
            <h3 class="mt-2 text-lg font-bold">Node.js / Express</h3>
            <p class="mt-3 text-sm text-slate-400">
              Procesamiento de datos y exposición de servicios mediante una API REST.
            </p>
          </article>

          <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p class="text-xs font-bold uppercase text-cyan-400">Almacenamiento</p>
            <h3 class="mt-2 text-lg font-bold">MongoDB</h3>
            <p class="mt-3 text-sm text-slate-400">
              Base de datos encargada de almacenar el historial de mediciones.
            </p>
          </article>

        </div>

        <article class="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 class="font-bold">Estado de los servicios</h3>

          <div class="mt-5 space-y-4">
            <div class="flex items-center justify-between border-b border-slate-800 pb-3">
              <span class="text-sm text-slate-300">API Express</span>
              <span id="estadoAPI" class="text-sm text-yellow-400">Consultando...</span>
            </div>

            <div class="flex items-center justify-between border-b border-slate-800 pb-3">
              <span class="text-sm text-slate-300">MongoDB</span>
              <span id="estadoDB" class="text-sm text-yellow-400">Consultando...</span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-300">ESP32 / Datos</span>
              <span id="estadoESP32" class="text-sm text-yellow-400">Esperando...</span>
            </div>
          </div>
        </article>

      </section>

    </main>

    <footer class="border-t border-slate-800 px-6 py-5 text-center">
      <p class="text-xs text-slate-500">
        MOTOR MONITOR | ESP32 + MQTT + Node.js + MongoDB
      </p>
      <p class="mt-1 text-xs text-slate-600">
        Sistema de monitoreo y detección de anomalías en un motor.
      </p>
    </footer>

  </div>
</div>
`

// ==========================================
// NAVEGACION DEL MENU
// ==========================================

const titulos = {
  resumen: 'Resumen general',
  sensores: 'Sensores del motor',
  alertas: 'Alertas inteligentes',
  graficas: 'Análisis gráfico',
  historial: 'Historial de mediciones',
  sistema: 'Información del sistema'
}

function mostrarSeccion(nombre) {
  const seccion = document.querySelector(`#seccion-${nombre}`)
  if (!seccion) return

  document.querySelectorAll('.seccion').forEach(elemento => {
    elemento.classList.add('hidden')
  })

  seccion.classList.remove('hidden')

  document.querySelectorAll('.nav-btn').forEach(boton => {
    const activo = boton.dataset.section === nombre

    boton.classList.toggle('bg-cyan-500/10', activo)
    boton.classList.toggle('text-cyan-400', activo)
    boton.classList.toggle('font-semibold', activo)
    boton.classList.toggle('text-slate-400', !activo)
  })

  document.querySelector('#tituloPagina').textContent = titulos[nombre]

  requestAnimationFrame(() => {
    Object.values(graficas).forEach(grafica => grafica.resize())
  })
}

document.querySelectorAll('.nav-btn').forEach(boton => {
  boton.addEventListener('click', () => {
    mostrarSeccion(boton.dataset.section)
  })
})

// ==========================================
// CONFIGURACION DE GRAFICAS
// ==========================================

function crearGrafica(id, etiqueta, color) {
  const contexto = document.getElementById(id)

  graficas[id] = new Chart(contexto, {
    type: 'line',

    data: {
      labels: [],
      datasets: [{
        label: etiqueta,
        data: [],
        borderColor: color,
        backgroundColor: color + '20',
        borderWidth: 2,
        pointRadius: 2,
        pointHoverRadius: 5,
        tension: 0.3,
        fill: true,
        spanGaps: false
      }]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,

      interaction: {
        intersect: false,
        mode: 'index'
      },

      plugins: {
        legend: {
          labels: {
            color: '#cbd5e1'
          }
        }
      },

      scales: {
        x: {
          ticks: {
            color: '#94a3b8',
            maxTicksLimit: 7
          },
          grid: {
            color: '#1e293b'
          }
        },

        y: {
          beginAtZero: true,
          ticks: {
            color: '#94a3b8'
          },
          grid: {
            color: '#1e293b'
          }
        }
      }
    }
  })
}

crearGrafica('graficaResumen', 'Corriente (A)', '#22d3ee')
crearGrafica('graficaCorriente', 'Corriente (A)', '#22d3ee')
crearGrafica('graficaTemperatura', 'Temperatura (°C)', '#fb923c')
crearGrafica('graficaHumedad', 'Humedad (%)', '#60a5fa')
crearGrafica('graficaDistancia', 'Distancia (cm)', '#c084fc')
crearGrafica('graficaFlujo', 'Flujo (L/min)', '#34d399')

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

function mostrarValor(valor, unidad) {
  if (
    valor === null ||
    valor === undefined ||
    !Number.isFinite(Number(valor))
  ) {
    return 'Sin lectura'
  }

  return `${Number(valor).toFixed(2)} ${unidad}`
}

function formatoFecha(fecha) {
  if (!fecha) return '--'

  const date = new Date(fecha)

  if (Number.isNaN(date.getTime())) return '--'

  return date.toLocaleString('es-MX')
}

function actualizarGrafica(id, mediciones, campo) {
  const grafica = graficas[id]
  if (!grafica) return

  const registros = [...mediciones].reverse()

  grafica.data.labels = registros.map(m =>
    m.fecha ? new Date(m.fecha).toLocaleTimeString('es-MX') : '--'
  )

  grafica.data.datasets[0].data = registros.map(m =>
    m[campo] ?? null
  )

  grafica.update('none')
}

// ==========================================
// DETECTOR DE ANOMALIAS
// ==========================================

function evaluarVariable(nombre, valor, limite, unidad, tipo) {
  if (
    valor === null ||
    valor === undefined ||
    valor === '' ||
    !Number.isFinite(Number(valor))
  ) {
    return {
      nombre,
      estado: 'sin_lectura',
      mensaje: 'No se recibió información del sensor.',
      valor: null
    }
  }

  const numero = Number(valor)

  if (tipo === 'maximo' && numero > limite) {
    return {
      nombre,
      estado: 'alerta',
      mensaje: `Valor elevado: ${numero.toFixed(2)} ${unidad}. Límite: ${limite} ${unidad}.`,
      valor: numero
    }
  }

  if (tipo === 'minimo' && numero < limite) {
    return {
      nombre,
      estado: 'alerta',
      mensaje: `Flujo insuficiente: ${numero.toFixed(2)} ${unidad}. Mínimo: ${limite} ${unidad}.`,
      valor: numero
    }
  }

  return {
    nombre,
    estado: 'normal',
    mensaje: `Medición dentro del límite: ${numero.toFixed(2)} ${unidad}.`,
    valor: numero
  }
}

function analizarAnomalias(medicion) {
  if (!medicion) return

  const resultados = [
    evaluarVariable(
      'Corriente eléctrica',
      medicion.corriente,
      UMBRALES.corriente,
      'A',
      'maximo'
    ),

    evaluarVariable(
      'Temperatura',
      medicion.temperatura,
      UMBRALES.temperatura,
      '°C',
      'maximo'
    ),

    {
      nombre: 'Humedad relativa',
      estado: medicion.humedad == null ? 'sin_lectura' : 'no_evaluado',
      mensaje: medicion.humedad == null
        ? 'No se recibió información del sensor.'
        : `Lectura informativa: ${Number(medicion.humedad).toFixed(2)} %. No hay límite configurado.`,
      valor: medicion.humedad ?? null
    },

    {
      nombre: 'Distancia',
      estado: medicion.distancia_cm == null ? 'sin_lectura' : 'no_evaluado',
      mensaje: medicion.distancia_cm == null
        ? 'No se recibió información del sensor.'
        : `Lectura informativa: ${Number(medicion.distancia_cm).toFixed(2)} cm. No hay límite configurado.`,
      valor: medicion.distancia_cm ?? null
    }
  ]

  // El campo estado = operativo confirma el estado
  // del dispositivo, no necesariamente que el motor esté encendido.
  // Para evaluar el flujo se necesita motor_encendido explícito.

  const motorEncendido =
    medicion.motor_encendido === true ||
    medicion.motor_encendido === 1

  if (motorEncendido) {
    resultados.push(
      evaluarVariable(
        'Flujo de agua',
        medicion.flujo,
        UMBRALES.flujo,
        'L/min',
        'minimo'
      )
    )
  } else {
    resultados.push({
      nombre: 'Flujo de agua',
      estado: 'no_evaluado',
      mensaje: 'No se confirmó que el motor esté encendido. No se evalúa el flujo.',
      valor: medicion.flujo ?? null
    })
  }

  mostrarAlertas(resultados)
}

function mostrarAlertas(resultados) {
  const lista = document.querySelector('#listaAlertas')

  const alertas = resultados.filter(r => r.estado === 'alerta')
  const normales = resultados.filter(r => r.estado === 'normal')
  const sinLectura = resultados.filter(r => r.estado === 'sin_lectura')

  document.querySelector('#totalAlertas').textContent = alertas.length
  document.querySelector('#variablesNormales').textContent = normales.length
  document.querySelector('#sensoresSinLectura').textContent = sinLectura.length

  const estado = document.querySelector('#estadoAlertas')
  const descripcion = document.querySelector('#descripcionAlertas')

  if (alertas.length > 0) {
    estado.textContent = 'Se detectaron posibles anomalías'
    estado.className = 'mt-3 text-lg font-bold text-red-400'

    descripcion.textContent =
      'Una o más mediciones superan los límites de referencia.'
  } else if (sinLectura.length > 0) {
    estado.textContent = 'Supervisión incompleta'
    estado.className = 'mt-3 text-lg font-bold text-yellow-400'

    descripcion.textContent =
      'Hay sensores que no están proporcionando información.'
  } else {
    estado.textContent = 'Variables dentro de los límites evaluados'
    estado.className = 'mt-3 text-lg font-bold text-emerald-400'

    descripcion.textContent =
      'No se detectaron valores fuera de los límites evaluados.'
  }

  lista.innerHTML = resultados.map(resultado => {
    let color = 'border-emerald-500/20 bg-emerald-500/5'
    let etiqueta = 'NORMAL'
    let texto = 'text-emerald-400'
    let icono = '✓'

    if (resultado.estado === 'alerta') {
      color = 'border-red-500/30 bg-red-500/5'
      etiqueta = 'ANOMALÍA'
      texto = 'text-red-400'
      icono = '⚠'
    }

    if (resultado.estado === 'sin_lectura') {
      color = 'border-yellow-500/30 bg-yellow-500/5'
      etiqueta = 'SIN LECTURA'
      texto = 'text-yellow-400'
      icono = '!'
    }

    if (resultado.estado === 'no_evaluado') {
      color = 'border-slate-700 bg-slate-800/50'
      etiqueta = 'NO EVALUADO'
      texto = 'text-slate-400'
      icono = '—'
    }

    return `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border ${color} p-4">
        <div class="flex items-center gap-3">
          <span class="text-xl ${texto}">${icono}</span>
          <div>
            <p class="font-semibold text-slate-200">${resultado.nombre}</p>
            <p class="mt-1 text-sm text-slate-400">${resultado.mensaje}</p>
          </div>
        </div>

        <span class="text-xs font-bold ${texto}">
          ${etiqueta}
        </span>
      </div>
    `
  }).join('')
}

// ==========================================
// ACTUALIZAR INFORMACION
// ==========================================

async function cargarMediciones() {
  if (consultando) return
  consultando = true

  try {
    const [respuesta, totalRespuesta] = await Promise.all([
      fetch(`${API_URL}/mediciones?limite=10`),
      fetch(`${API_URL}/mediciones/total`)
    ])

    if (!respuesta.ok || !totalRespuesta.ok) {
      throw new Error('Error al consultar la API')
    }

    const datos = await respuesta.json()
    const totalDatos = await totalRespuesta.json()

    medicionesActuales = datos.mediciones || []

    const ultima = medicionesActuales[0]

    // CONEXION
    document.querySelector('#conexion').className =
      'h-2.5 w-2.5 rounded-full bg-emerald-400'

    document.querySelector('#conexionTexto').textContent =
      'API conectada'

    document.querySelector('#conexionTexto').className =
      'text-xs font-semibold text-emerald-400'

    document.querySelector('#estadoAPI').textContent = 'Conectada'
    document.querySelector('#estadoAPI').className = 'text-sm text-emerald-400'

    // La API responde, pero esto no verifica por separado MongoDB.
    document.querySelector('#estadoDB').textContent = 'API disponible'
    document.querySelector('#estadoDB').className = 'text-sm text-emerald-400'

    // TOTAL
    document.querySelector('#total').textContent = totalDatos.total ?? 0
    document.querySelector('#totalHistorial').textContent =
      `${totalDatos.total ?? 0} registros`

    if (ultima) {
      // DISPOSITIVO Y ESTADO
      document.querySelector('#dispositivo').textContent =
        ultima.dispositivo || '--'

      const estado = ultima.estado || '--'

      document.querySelector('#estadoMotor').textContent = estado

      const estadoNormalizado = String(estado).toLowerCase()
      const motorOperativo = estadoNormalizado === 'operativo'

      document.querySelector('#estadoMotor').className =
        motorOperativo
          ? 'text-2xl font-extrabold text-emerald-400'
          : 'text-2xl font-extrabold text-yellow-400'

      document.querySelector('#estadoESP32').textContent =
        'Datos recibidos'

      document.querySelector('#estadoESP32').className =
        'text-sm text-emerald-400'

      // VALORES DEL RESUMEN
      document.querySelector('#resCorriente').textContent =
        mostrarValor(ultima.corriente, 'A')

      document.querySelector('#resTemperatura').textContent =
        mostrarValor(ultima.temperatura, '°C')

      document.querySelector('#resHumedad').textContent =
        mostrarValor(ultima.humedad, '%')

      document.querySelector('#resDistancia').textContent =
        mostrarValor(ultima.distancia_cm, 'cm')

      document.querySelector('#resFlujo').textContent =
        mostrarValor(ultima.flujo, 'L/min')

      // VALORES DETALLADOS
      document.querySelector('#senCorriente').textContent =
        mostrarValor(ultima.corriente, 'A')

      document.querySelector('#senTemperatura').textContent =
        mostrarValor(ultima.temperatura, '°C')

      document.querySelector('#senHumedad').textContent =
        mostrarValor(ultima.humedad, '%')

      document.querySelector('#senDistancia').textContent =
        mostrarValor(ultima.distancia_cm, 'cm')

      document.querySelector('#senFlujo').textContent =
        mostrarValor(ultima.flujo, 'L/min')

      // ANALISIS AUTOMATICO
      analizarAnomalias(ultima)

    } else {
      document.querySelector('#estadoESP32').textContent = 'Sin mediciones'
      document.querySelector('#estadoESP32').className = 'text-sm text-yellow-400'

      document.querySelector('#estadoMotor').textContent = 'Sin datos'
      document.querySelector('#dispositivo').textContent = '--'

      document.querySelector('#resCorriente').textContent = 'Sin lectura'
      document.querySelector('#resTemperatura').textContent = 'Sin lectura'
      document.querySelector('#resHumedad').textContent = 'Sin lectura'
      document.querySelector('#resDistancia').textContent = 'Sin lectura'
      document.querySelector('#resFlujo').textContent = 'Sin lectura'

      document.querySelector('#senCorriente').textContent = 'Sin lectura'
      document.querySelector('#senTemperatura').textContent = 'Sin lectura'
      document.querySelector('#senHumedad').textContent = 'Sin lectura'
      document.querySelector('#senDistancia').textContent = 'Sin lectura'
      document.querySelector('#senFlujo').textContent = 'Sin lectura'

      mostrarAlertas([
        { nombre: 'Corriente eléctrica', estado: 'sin_lectura', mensaje: 'No hay mediciones disponibles.' },
        { nombre: 'Temperatura', estado: 'sin_lectura', mensaje: 'No hay mediciones disponibles.' },
        { nombre: 'Humedad relativa', estado: 'sin_lectura', mensaje: 'No hay mediciones disponibles.' },
        { nombre: 'Distancia', estado: 'sin_lectura', mensaje: 'No hay mediciones disponibles.' },
        { nombre: 'Flujo de agua', estado: 'no_evaluado', mensaje: 'No hay mediciones disponibles.' }
      ])
    }

    // GRAFICAS
    actualizarGrafica('graficaResumen', medicionesActuales, 'corriente')
    actualizarGrafica('graficaCorriente', medicionesActuales, 'corriente')
    actualizarGrafica('graficaTemperatura', medicionesActuales, 'temperatura')
    actualizarGrafica('graficaHumedad', medicionesActuales, 'humedad')
    actualizarGrafica('graficaDistancia', medicionesActuales, 'distancia_cm')
    actualizarGrafica('graficaFlujo', medicionesActuales, 'flujo')

    // HISTORIAL
    const tabla = document.querySelector('#tablaMediciones')

    if (medicionesActuales.length === 0) {
      tabla.innerHTML = `
        <tr>
          <td colspan="6" class="p-6 text-center text-slate-500">
            No existen mediciones almacenadas.
          </td>
        </tr>
      `
    } else {
      tabla.innerHTML = medicionesActuales.map(m => `
        <tr class="transition-colors hover:bg-slate-800/60">
          <td class="whitespace-nowrap px-5 py-4 text-slate-300">
            ${formatoFecha(m.fecha)}
          </td>
          <td class="px-5 py-4 text-cyan-400">
            ${mostrarValor(m.corriente, 'A')}
          </td>
          <td class="px-5 py-4 text-orange-400">
            ${mostrarValor(m.temperatura, '°C')}
          </td>
          <td class="px-5 py-4 text-blue-400">
            ${mostrarValor(m.humedad, '%')}
          </td>
          <td class="px-5 py-4 text-purple-400">
            ${mostrarValor(m.distancia_cm, 'cm')}
          </td>
          <td class="px-5 py-4 text-emerald-400">
            ${mostrarValor(m.flujo, 'L/min')}
          </td>
        </tr>
      `).join('')
    }

    // ACTUALIZACION
    document.querySelector('#actualizacion').textContent =
      new Date().toLocaleTimeString('es-MX')

  } catch (error) {
    console.error('Error al cargar el sistema:', error)

    document.querySelector('#conexion').className =
      'h-2.5 w-2.5 rounded-full bg-red-500'

    document.querySelector('#conexionTexto').textContent =
      'API desconectada'

    document.querySelector('#conexionTexto').className =
      'text-xs font-semibold text-red-400'

    document.querySelector('#estadoAPI').textContent = 'Sin conexión'
    document.querySelector('#estadoAPI').className = 'text-sm text-red-400'

    document.querySelector('#estadoDB').textContent = 'No disponible'
    document.querySelector('#estadoDB').className = 'text-sm text-red-400'

    document.querySelector('#estadoESP32').textContent = 'No confirmado'
    document.querySelector('#estadoESP32').className = 'text-sm text-yellow-400'

  } finally {
    consultando = false
  }
}

// ==========================================
// INICIAR SISTEMA
// ==========================================

mostrarSeccion('resumen')
cargarMediciones()
setInterval(cargarMediciones, 3000)
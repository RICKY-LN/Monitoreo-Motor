# Monitoreo y detección de anomalías en un motor

Proyecto final de DWSSR: prototipo web para monitorear una bomba de agua pequeña y detectar cambios anómalos en su funcionamiento mediante telemetría.

## Propósito

Construir y evaluar un sistema que registre mediciones del motor y detecte comportamientos inusuales. Compararemos un método de detección de anomalías implementado en JavaScript con reglas simples de umbral.

El prototipo tiene fines académicos: no busca certificar una solución industrial ni diagnosticar fallas mecánicas con certeza.

## Componentes

- ESP32 DevKit V1 — 1 pieza
- Mini bomba de agua DC — 1 pieza
- Sensor de corriente ACS712 — 1 pieza
- Sensor MPU6050 — 1 pieza
- Sensor de temperatura DS18B20 — 1 pieza

## Arquitectura prevista

- **Microcontrolador:** ESP32 para leer los sensores.
- **Comunicación:** MQTT para enviar la telemetría.
- **Backend:** Node.js con Express.
- **Interfaz web:** visualización de mediciones y alertas.
- **Persistencia:** MongoDB.
- **Detección:** algoritmo desarrollado en JavaScript.

## Integrantes y responsabilidades

| Integrante | Usuario de GitHub | Responsabilidad |
|---|---|---|
| Arias Escárcega Ricardo | [@RICKY-LN](https://github.com/RICKY-LN) | Coordinación e integración del proyecto |
| Diego Ignacio Jonathan | [@jonathandiecio](https://github.com/jonathandiecio) | Interfaz web |
| Estrada Mendoza Saúl | [@EstradaSaul04](https://github.com/EstradaSaul04) | Detección de anomalías y evaluación |
| Medina Romero Andrea | [@Andreamedina24](https://github.com/Andreamedina24) | Comunicación MQTT |
| Orozco Ramírez Alfredo Atzin | [@Altzin-MX](https://github.com/Altzin-MX) | Sensores y conexiones con el ESP32 |
| Victor Giovanni Ordoñez Romero | [@Giovanni2202](https://github.com/Giovanni2202) | Backend con Express y MongoDB |

## Mediciones

El prototipo contempla registrar:

- **Corriente del motor:** lectura del ACS712; unidad y rango por confirmar.
- **Vibración o movimiento:** lecturas del MPU6050; unidades y ejes que se analizarán por confirmar.
- **Temperatura:** lectura del DS18B20, en grados Celsius.
- **Frecuencia de muestreo:** por definir.

## Plan de pruebas

1. Registrar mediciones durante el funcionamiento habitual de la bomba.
2. Repetir las mediciones en condiciones de prueba acordadas por el equipo.
3. Guardar las lecturas y anotar qué condición se estaba probando.
4. Revisar si el sistema detectó las condiciones anómalas y si generó alertas incorrectas.

Las condiciones específicas, la duración y el número de repeticiones quedan pendientes de definir.

## Evaluación

Se comparará el método de detección de anomalías con reglas simples de umbral usando los mismos datos de prueba. El equipo definirá cómo identificar las condiciones de referencia y qué métricas reportar, por ejemplo:

- Anomalías detectadas.
- Alertas incorrectas.
- Tiempo que tarda el sistema en generar una alerta.

## Material auxiliar por confirmar

- Fuente de alimentación compatible con el voltaje y la corriente de la bomba.
- MOSFET lógico o controlador de motor y diodo de protección.
- Resistencia de 4.7 kΩ para el DS18B20, si la sonda o el módulo no la incluye.
- Protoboard y cables Dupont.
- Manguera y recipiente para las pruebas.

Hay que confirmar el voltaje y la corriente de la bomba, la versión del ACS712 y el tipo de módulo MPU6050 antes de definir las conexiones.

## Pendientes del equipo

- Confirmar las especificaciones de la bomba y de los módulos de sensores.
- Definir conexiones y pines del ESP32.
- Acordar formato y frecuencia de las mediciones.
- Diseñar las condiciones de prueba y los criterios de evaluación.
- Documentar instalación y ejecución cuando el código esté listo.

## Colaboración

Trabajaremos en ramas por funcionalidad y propondremos los cambios mediante pull requests para revisarlos en equipo.

Nombres de rama sugeridos:

- `feat/nombre-funcionalidad`
- `fix/nombre-del-arreglo`
- `docs/nombre-del-tema`

## Privacidad

No suban contraseñas, tokens, archivos `.env`, datos personales ni credenciales de la base de datos. Cuando se defina la configuración, se puede agregar un `.env.example` sin valores secretos.

El material de referencia de `sources/` no forma parte del repositorio compartido.


## Avance en `feat/ingesta-telemetria-mongo`

- **Configuración MQTT y variables de entorno (`backend/mqtt/mqttClient.js`, `backend/.env.example`):** cliente MQTT en Node.js (ES Modules) con reconexión automática, manejo de eventos (`connect`, `reconnect`, `offline`, `error`) y variables configurables (`MQTT_BROKER_URL`, `MQTT_TOPIC_TELEMETRIA`, `MQTT_TOPIC_ESTADO`, credenciales y `MQTT_CLIENT_ID`).
- **Validación y normalización de telemetría (`backend/mqtt/telemetryParser.js`):** suscripción a los *topics* de telemetría y estado, validación de JSON y lecturas numéricas (`corriente`, `vibracion`, `temperatura`), y normalización de `motor_id`, `timestamp_ms` y `lecturas` descartando mensajes inválidos sin detener el servicio.
- **Integración con persistencia y flujo en tiempo real (`backend/mqtt/mqttService.js`):** conexión de las lecturas válidas con `procesarTelemetria` (`backend/services/telemetriaService.js`) para guardar en MongoDB, evaluar anomalías y emitir hacia el tablero web.
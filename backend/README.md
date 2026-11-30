# Backend y persistencia de telemetría (Express + MongoDB)

Servicio backend del proyecto final de **DWSSR** encargado de recibir, validar y almacenar en MongoDB las mediciones de la bomba de agua, gestionar las corridas experimentales, ejecutar la detección de anomalías en JavaScript y retransmitir eventos en tiempo real a la interfaz web.

* **Ramas de desarrollo:** `feat/backend-base-mongo`, `feat/api-corridas`, `feat/ingesta-telemetria-mongo`
* **Responsable del backend:** Victor Giovanni Ordoñez Romero (`@Giovanni2202`)

## Requisitos previos

* Node.js 18 o superior.
* Instancia de **MongoDB** corriendo localmente (puerto `27017`) o mediante contenedor Docker.

## Instalación y ejecución

1. Entrar a la carpeta del módulo e instalar dependencias (genera la carpeta local `node_modules/`):
   ```bash
   cd backend
   npm install
   ```

2. Crear el archivo de variables de entorno `.env` tomando como base `.env.example` (nunca subir `.env` al repositorio):
   ```bash
   cp .env.example .env
   ```
   *(Nota: Por defecto el servidor usa `PORT=4000`. Si el frontend espera el puerto `3000`, basta con cambiar `PORT=3000` en `.env`).*

3. Levantar MongoDB (si se usa Docker en Codespaces o local):
   ```bash
   docker run -d -p 27017:27017 --name mongo-dwssr -v mongo_data:/data/db mongo:7
   ```

4. Iniciar el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```

## Estructura del módulo

```text
backend/
├── config/
│   └── db.js                 # Conexión aislada a MongoDB con Mongoose
├── models/
│   ├── Corrida.js            # Control de pruebas experimentales (normal vs. anomalía inducida)
│   ├── Medicion.js           # Serie de tiempo de sensores y dictamen de detectores
│   └── Alerta.js             # Registro puntual de eventos anómalos disparados
├── services/
│   ├── telemetriaService.js  # Validación, persistencia en MongoDB y emisión en vivo
│   ├── detectorService.js    # Módulo aislado para detección en JavaScript (@EstradaSaul04)
│   └── sseService.js         # Manejo de clientes conectados por Server-Sent Events
├── controllers/
│   └── corridaController.js  # Lógica de negocio de corridas, historial e ingesta
├── routes/
│   └── corridaRoutes.js      # Definición de endpoints REST
├── .env.example              # Plantilla de configuración sin secretos
└── server.js                 # Punto de entrada de Express
```

## Endpoints disponibles

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica el estado del servidor Express y la conexión a MongoDB. |
| `GET` | `/api/stream` | Canal en tiempo real (**SSE**) que emite cada medición procesada al frontend. |
| `POST` | `/api/corridas/iniciar` | Inicia una corrida experimental (`motor_id`, `nombre`, `condicion`) y etiqueta los datos entrantes. |
| `PATCH` | `/api/corridas/:id/finalizar` | Cierra una corrida activa registrando su `fecha_fin`. |
| `GET` | `/api/corridas` | Lista todas las corridas registradas. |
| `GET` | `/api/mediciones?corridaId=...` | Consulta el historial de lecturas para gráficas. |
| `GET` | `/api/alertas?corridaId=...` | Consulta la bitácora de anomalías detectadas. |
| `POST` | `/api/telemetria` | Endpoint de ingesta para pruebas HTTP o puente de telemetría. |

## Puntos de integración con el equipo

* **Comunicación MQTT (`@Andreamedina24`):** Al recibir un mensaje JSON del broker, invocar `procesarTelemetria(datos)` desde `backend/services/telemetriaService.js` (o enviarlo vía `POST /api/telemetria`).
* **Detección de anomalías (`@EstradaSaul04`):** Implementar los umbrales finales y el algoritmo estadístico en la función `evaluarTelemetria(lecturaActual, ventanaHistorica)` dentro de `backend/services/detectorService.js`.
* **Interfaz web (`@jonathandiecio`):** Consumir los endpoints REST de historial/corridas y suscribirse a `GET /api/stream` mediante `EventSource`.
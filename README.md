# Tablero web de monitoreo (Vite + Tailwind)

Parte del proyecto final de DWSSR: interfaz del sistema de monitoreo y detección de anomalías en un motor.

## Ejecutar
    npm install
    cp .env.example .env     # VITE_MOCK=true usa datos simulados; false usa el backend
    npm run dev              # http://localhost:5173

## Qué muestra (requisito del documento)
Estado actual · variables medidas con unidades · resultado de cada detector · alertas · historial consultable (filtro por corrida y solo anomalías).

## Contrato con el backend
Ver comentario al inicio de `src/api.js`. Con VITE_MOCK=false el frontend espera SSE en `/api/stream` y el historial en `/api/mediciones`.

## Datos de ejemplo
Con `VITE_MOCK=true` se muestra un banner amarillo fijo, el título de la pestaña lleva [EJEMPLO] y los registros se nombran `EJEMPLO-...`. Para la demo final usar `VITE_MOCK=false`.

## Coordinación pendiente
- Víctor: endpoints de historial y formato de eventos SSE (ver `src/api.js`).
- Saúl: campos del resultado del detector (`detections: [{ method, score, anomaly }]`).

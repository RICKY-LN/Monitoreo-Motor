# Sistema web para monitoreo y detección de anomalías en un motor

Proyecto final de DWSSR. Prototipo académico para monitorear una bomba de agua pequeña, recibir telemetría y detectar comportamientos anómalos.

## Objetivo

Evaluar experimentalmente qué aporta un método de detección de anomalías en JavaScript frente a reglas simples de umbral. El prototipo integra sensores y microcontrolador, MQTT, backend con Express, interfaz web y persistencia en MongoDB.

## Componentes previstos

- Sensores y microcontrolador para capturar mediciones del motor.
- Comunicación MQTT para transportar telemetría.
- Backend en Node.js y Express.
- Interfaz web para visualizar mediciones y alertas.
- MongoDB para persistencia.
- Algoritmo de detección implementado en JavaScript.

## Estado

Repositorio inicial. La arquitectura, las mediciones y el método de detección se definirán y documentarán conforme avance el proyecto.

## Colaboración

Antes de comenzar, revisen los pendientes y acuerdos del equipo. Trabajen en ramas por funcionalidad y propongan los cambios mediante pull requests para revisarlos juntos.

Nombres de rama sugeridos: `feat/nombre-funcionalidad`, `fix/nombre-del-arreglo` y `docs/nombre-del-tema`.

## Privacidad y datos

No suban contraseñas, tokens, archivos `.env`, datos personales ni credenciales de la base de datos. Usen un `.env.example` sin valores secretos cuando se defina la configuración.

El material de referencia sincronizado está en `sources/` y queda excluido de este repositorio.

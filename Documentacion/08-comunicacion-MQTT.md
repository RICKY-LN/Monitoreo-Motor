# 9. Comunicación MQTT

# 9.1 Introducción

MQTT es un protocolo de comunicación utilizado para intercambiar mensajes entre dispositivos mediante un broker.

En este proyecto, el ESP32 utiliza Wi-Fi para conectarse al broker y publicar información de los sensores.

# 9.2 Configuración

El firmware utiliza la biblioteca PubSubClient para establecer la comunicación MQTT.

Los parámetros configurados son:

-Servidor MQTT: dirección IP del equipo donde se ejecuta el broker.

-Puerto: 1883.

-Identificador del cliente: ESP32_Monitor_Motor.

Las credenciales y direcciones reales deben mantenerse fuera del repositorio público.

# 9.3 Tópicos implementados

Tópico y Función

dwssr/motor/telemetr: Publicación de datos de sensores

dwssr/motor/status: Estado de conexión del ESP32

# 9.4 Intervalo de publicación

El firmware tiene configurado un intervalo de 2000 milisegundos para transmitir los datos de telemetría.

Esto equivale a una publicación aproximadamente cada dos segundos cuando la conexión está disponible.

# 9.5 Estructura del mensaje JSON

Ejemplo ilustrativo del formato de telemetría:

{
  "device": "ESP32_Monitor_Motor",
  "uptime_ms": 12000,
  "current_A": 0.45,
  "temperature_C": 28.5,
  "vibration_g": 0.12,
  "flow_rate_Lmin": 1.8,
  "water_volume_L": 0.25,
  "flow_pulses": 10,
  "anomaly": false,
  "reasons": []
}

Los valores anteriores son únicamente ejemplos de formato y no representan resultados experimentales.

# 9.6 Verificación con MQTT Explorer

1.Abrir MQTT Explorer.

2.Configurar la conexión con el broker.

3.Introducir la dirección IP y el puerto.

4.Conectarse al servidor.

5.Buscar el tópico dwssr/motor/telemetry.

6.Observar los mensajes JSON recibidos.

7.Verificar que los datos se actualicen aproximadamente cada dos segundos.

8.Revisar el tópico dwssr/motor/status.

# 9.7 Control remoto de la bomba

El control remoto de la bomba es una funcionalidad contemplada en el diseño del proyecto.

Para implementarla se requiere:

-Definir un tópico MQTT de control.

-Suscribir el ESP32 a dicho tópico.

-Implementar una función de recepción de mensajes.

-Validar los comandos recibidos.

-Conectar una salida del ESP32 a un controlador de potencia.

-Implementar estados seguros para la bomba.

Como comandos previstos se consideran:

| Mensaje | Acción |
|---|---|
| ON | Encender bomba |
| OFF | Apagar bomba |


Estado: pendiente de integración y validación en el firmware proporcionado.
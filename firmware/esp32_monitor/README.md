# Firmware ESP32 con PlatformIO

## Archivos

- `platformio.ini`: placa ESP32 y bibliotecas.
- `src/main.cpp`: firmware del monitor.
- `include/config.example.h`: plantilla pública de configuración.
- `include/config.h`: configuración local con credenciales; no se debe subir a Git.

## Preparación

1. Copia `include/config.example.h` como `include/config.h`.
2. En `include/config.h`, completa Wi-Fi y dirección/IP del broker MQTT.
3. Confirma los modelos de sensores, el divisor del ACS712 y el factor de pulsos del medidor de flujo antes de conectar.
4. Mantén la bomba apagada al encender la placa para calibrar el cero del ACS712.

## Abrir y usar en VS Code

Abre esta carpeta `esp32_monitor` en Visual Studio Code con la extensión PlatformIO IDE. Conecta el ESP32 con cable USB de datos, selecciona el puerto COM, pulsa Build, luego Upload y abre el monitor serial a 115200 baudios.

## Temas y telemetría

Publica a `MQTT_TOPIC_TELEMETRY`. El JSON contiene `deviceId`, `timestamp` UTC, `runId`, mediciones y unidades. La detección de anomalías debe implementarse en el backend JavaScript. `MIN_FLOW_L_MIN` queda como parámetro para ese análisis, no se clasifica una anomalía en el firmware.

El código supone ACS712 con divisor 10 kOhm / 20 kOhm y medidor de flujo conectado al GPIO27. Confirma estos supuestos con el hardware real. El broker MQTT debe ser accesible en la red Wi-Fi del ESP32; no uses `localhost` como `MQTT_HOST`.

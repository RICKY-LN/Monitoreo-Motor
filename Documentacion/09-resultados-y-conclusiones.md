# 10. Resultados y conclusiones

# 10.1 Resultados

En esta sección se documentarán los resultados obtenidos durante las pruebas individuales y generales del prototipo.

Se registrarán las mediciones realizadas por cada sensor y se compararán con los instrumentos de referencia.

También se incluirán capturas del monitor serial, evidencias de conexión MQTT y fotografías del funcionamiento físico.

# 10.2 Resultados por sensor

En esta sección se registran los resultados obtenidos durante las pruebas de funcionamiento de los sensores y del sistema de comunicación.

| Prueba | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|
| Lectura del ACS712 | Medición de corriente | Pendiente | Pendiente |
| Lectura del DS18B20 | Medición de temperatura | Pendiente | Pendiente |
| Lectura del MPU6050 | Detección de vibraciones | Pendiente | Pendiente |
| Lectura del YF-S201 | Medición del flujo de agua | Pendiente | Pendiente |
| Conexión Wi-Fi | Conexión con la red | Pendiente | Pendiente |
| Comunicación MQTT | Envío de datos al servidor | Pendiente | Pendiente |

## Observaciones

-Registrar las mediciones obtenidas en cada prueba.
-Comparar los valores con instrumentos de referencia cuando sea posible.
-Anotar errores o comportamientos inesperados.
-Actualizar el estado de cada prueba después de realizarla.

# 10.3 Conclusión

El desarrollo del prototipo DWSSR permite integrar diferentes sensores electrónicos con el ESP32 DevKit V1 para obtener información relacionada con el funcionamiento de un motor.

La utilización del ACS712, DS18B20, MPU6050 y YF-S201 permite monitorear variables eléctricas, térmicas, mecánicas e hidráulicas.

Por otra parte, la implementación de Wi-Fi y MQTT permite transmitir los datos obtenidos hacia un broker, facilitando su supervisión desde una herramienta externa.

Las pruebas de calibración y funcionamiento permitirán evaluar la precisión de los sensores y detectar posibles errores en las conexiones o en el procesamiento de información.

Finalmente, la integración del control remoto de la bomba permitirá ampliar las capacidades del prototipo mediante la recepción de comandos MQTT.

# 10.4 Trabajo futuro

-Completar la calibración experimental de los sensores.

-Integrar el control remoto de la bomba.

-Validar los comandos MQTT.

-Ajustar los umbrales de detección de anomalías.

-Incorporar un sistema de visualización de datos.

-Realizar pruebas de funcionamiento prolongadas.
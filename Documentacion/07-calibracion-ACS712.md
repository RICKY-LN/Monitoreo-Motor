# 8. Calibración del sensor ACS712

# 8.1 Objetivo

Establecer un punto de referencia para medir la corriente eléctrica consumida por el motor mediante el sensor ACS712.

# 8.2 Características del sensor

El prototipo utiliza un ACS712 de 5 A con una sensibilidad nominal aproximada de 185 mV/A.

Debido al divisor de voltaje de 10 kΩ y 15 kΩ, la sensibilidad efectiva que llega al ESP32 es:

185 mV/A × 0.60 = 111 mV/A.

Por lo tanto:

CURRENT_SENSITIVITY = 0.111 V/A.

# 8.3 Procedimiento de calibración

1.Comprobar que el ACS712 esté correctamente conectado.

2.Desactivar la carga eléctrica del motor.

3.Encender el ESP32.

4.Esperar a que se estabilice la señal.

5.Realizar 500 muestras analógicas.

6.Calcular el promedio de las muestras.

7.Convertir el promedio a voltaje.

8.Guardar el valor como referencia de corriente cero.

El firmware utiliza la siguiente expresión:

# currentOffsetVoltage = average × (3.3 / 4095.0)

# 8.4 Procedimiento de validación

1.Realizar una medición sin carga.

2.Registrar el resultado.

3.Conectar una carga conocida y compatible.

4.Medir la corriente con un instrumento de referencia.

5.Registrar la lectura del ACS712.

6.Comparar los resultados.

7.Repetir el procedimiento con diferentes condiciones de carga.

# 8.5 Cálculo del error porcentual

Error porcentual = |Medición del sensor - Medición de referencia| / Medición de referencia × 100.

# 8.6 Tabla de registro

| Tópico | Tipo | Función |
|---|---|---|
| dwssr/motor/telemetry | Publicación | Enviar datos de sensores |
| dwssr/motor/status | Publicación | Estado del ESP32 |
| dwssr/motor/control | Suscripción propuesta | Recibir comandos de bomba |

Nota: El tópico de control y sus comandos todavía requieren implementación en el firmware.

## Intervalos

| Parámetro | Valor |
|---|---|
| Intervalo de publicación | 2000 ms |
| Puerto MQTT | 1883 |
| Protocolo | MQTT |
| Conexión | Wi-Fi |

# 8.7 Consideraciones

El procedimiento de calibración inicial establece el punto cero, pero no garantiza por sí solo la exactitud de la medición.

Se debe considerar la tolerancia de las resistencias, la precisión del ADC del ESP32, el ruido eléctrico y la sensibilidad real del módulo.

La función de lectura del firmware utiliza un cálculo RMS de la señal respecto al punto cero. Por ello, debe comprobarse experimentalmente su comportamiento con el tipo de corriente que consume el motor.
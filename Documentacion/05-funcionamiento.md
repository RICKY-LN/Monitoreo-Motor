# Funcionamiento del sistema

# 6.1 Inicialización

Al encender el prototipo, el ESP32 ejecuta el procedimiento de configuración inicial.

Durante esta etapa:

-Inicia la comunicación serial.

-Configura la entrada analógica del ACS712.

-Inicializa el sensor DS18B20.

-Configura el GPIO27 para detectar pulsos del YF-S201.

-Inicializa la comunicación I2C.

-Intenta detectar el MPU6050.

-Realiza la calibración inicial del ACS712.

-Establece la conexión Wi-Fi.

-Configura la comunicación MQTT.

# 6.2 Obtención de datos

Cada sensor proporciona información diferente:

# ACS712

Obtiene muestras de la señal analógica y calcula una estimación de la corriente eficaz mediante el valor RMS de las variaciones respecto al punto cero.

# DS18B20

Solicita una medición de temperatura y devuelve el valor en grados Celsius.

# MPU6050

Obtiene muestras del acelerómetro, calcula la magnitud de la aceleración y estima la vibración mediante la desviación estándar de las muestras.

# YF-S201

Cuenta los pulsos generados por el sensor y utiliza un factor de pulsos por litro para calcular el flujo de agua y el volumen acumulado.

# 6.3 Procesamiento de información

El ESP32 utiliza los datos obtenidos para evaluar determinadas condiciones.

Los umbrales iniciales del firmware son:

| Variable | Valor | Descripción |
|---|---:|---|
| CURRENT_SENSITIVITY | 0.111 | Sensibilidad efectiva V/A |
| FLOW_PULSES_PER_LITER | 450 | Pulsos por litro iniciales |
| MAX_CURRENT_A | 1.20 | Umbral de corriente |
| MAX_TEMPERATURE_C | 45.0 | Umbral de temperatura |
| MAX_VIBRATION_G | 0.30 | Umbral de vibración |
| MIN_FLOW_LMIN | 0.50 | Flujo mínimo |
| PUBLISH_INTERVAL | 2000 | Intervalo MQTT en ms |

Estos valores son parámetros iniciales de demostración y deben ajustarse mediante pruebas experimentales.

6.4 Transmisión de información

El sistema publica los datos mediante MQTT cada 2000 milisegundos, siempre que exista conexión con el broker.

La información incluye:

-Identificador del dispositivo.

-Tiempo de funcionamiento.

-Corriente eléctrica.

-Temperatura.

-Vibración.

-Flujo de agua.

-Volumen acumulado.

-Pulsos del sensor de flujo.

-Estado de anomalía.

-Motivos de las anomalías detectadas.

6.5 Identificación de anomalías

El programa compara los valores medidos con los límites configurados.

Cuando una variable supera el umbral establecido, se agrega una descripción al arreglo de anomalías.

Los identificadores utilizados son:

-overcurrent

-overtemperature

-excessive_vibration

-low_water_flow

La identificación de estas condiciones depende de la correcta calibración de los sensores y de los umbrales configurados.
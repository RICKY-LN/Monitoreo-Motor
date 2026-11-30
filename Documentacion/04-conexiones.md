# Conexiones físicas del prototipo

## ESP32 DevKit V1

El ESP32 funciona como unidad principal de procesamiento y comunicación del prototipo. A este dispositivo se conectan los sensores encargados de obtener información del funcionamiento del motor.

## Tabla de conexiones

| Sensor | Pin del sensor | Pin ESP32 |
|---|---|---|
| ACS712 | VCC | VIN/5V |
| ACS712 | GND | GND |
| ACS712 | OUT | GPIO34 mediante divisor |
| DS18B20 | VCC | 3V3 |
| DS18B20 | GND | GND |
| DS18B20 | DATA | GPIO4 |
| MPU6050 | VCC | 3V3 |
| MPU6050 | GND | GND |
| MPU6050 | SDA | GPIO21 |
| MPU6050 | SCL | GPIO22 |
| YF-S201 | VCC | 5V según módulo |
| YF-S201 | GND | GND |
| YF-S201 | Signal | GPIO27 |

## Consideraciones

- Verificar que las conexiones GND compartan una referencia común.
- Utilizar un divisor de voltaje para adaptar la salida del ACS712.
- Comprobar que las señales de los sensores no superen los 3.3 V en las entradas del ESP32.
- Verificar la alimentación de cada componente antes de encender el prototipo.
- Utilizar una fuente externa adecuada para alimentar la bomba.
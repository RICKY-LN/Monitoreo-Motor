# 7. Procedimiento de pruebas de sensores

# 7.1 Objetivo

Verificar que los cuatro sensores conectados al ESP32 proporcionen lecturas coherentes y permitan realizar el monitoreo del prototipo.

# 7.2 Prueba del ACS712

1.Apagar el motor.

2.Encender el ESP32.

3.Esperar a que se realice la calibración inicial.

4.Registrar el voltaje de referencia.

5.Comprobar que la lectura de corriente sin carga sea cercana a cero.

6.Activar una carga controlada.

7.Observar las variaciones de corriente.

8.Comparar el resultado con un multímetro conectado en serie.

9.Registrar las diferencias.

# 7.3 Prueba del DS18B20

1.Verificar las conexiones de alimentación.

2.Comprobar la resistencia pull-up.

3.Iniciar el ESP32.

4.Revisar el monitor serial.

5.Registrar la temperatura ambiente.

6.Aplicar un cambio de temperatura controlado.

7.Observar las variaciones.

8.Comparar con un termómetro de referencia.

# 7.4 Prueba del MPU6050

1.Verificar las conexiones I2C.

2.Iniciar el ESP32.

3.Comprobar que el sensor sea detectado.

4.Mantenerlo inmóvil.

5.Registrar las lecturas.

6.Girar el módulo en diferentes direcciones.

7.Observar los cambios.

8.Realizar movimientos controlados para comprobar la detección de vibraciones.

# 7.5 Prueba del YF-S201

1.Verificar la alimentación y la señal.

2.Comprobar la conexión al GPIO27.

3.Iniciar el sistema.

4.Permitir el paso de agua.

5.Observar el incremento de pulsos.

6.Recoger una cantidad conocida de agua.

7.Comparar el volumen real con el calculado.

8.Ajustar el factor de calibración.

# 7.6 Prueba integral

Después de verificar cada sensor individualmente, se realizará una prueba general para comprobar el funcionamiento conjunto.

Se registrarán los valores de corriente, temperatura, vibración y flujo durante el funcionamiento del prototipo.

# 7.7 Registro de resultados

| No. | Sensor | Prueba | Resultado esperado | Estado |
|---|---|---|---|---|
| 1 | ACS712 | Sin carga | Corriente cercana a cero | Pendiente |
| 2 | ACS712 | Con carga | Detectar corriente | Pendiente |
| 3 | DS18B20 | Temperatura ambiente | Lectura en °C | Pendiente |
| 4 | MPU6050 | Sensor inmóvil | Lecturas estables | Pendiente |
| 5 | MPU6050 | Movimiento | Detectar variaciones | Pendiente |
| 6 | YF-S201 | Sin flujo | Sin pulsos | Pendiente |
| 7 | YF-S201 | Con flujo | Contabilizar pulsos | Pendiente |

Los resultados se completarán después de realizar las pruebas físicas.


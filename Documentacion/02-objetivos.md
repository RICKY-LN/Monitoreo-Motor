# 3. Objetivos

# 3.1 Objetivo general

Desarrollar un prototipo de monitoreo de motor mediante un ESP32 DevKit V1, integrando sensores electrónicos y comunicación MQTT para recopilar información sobre las condiciones de funcionamiento y permitir el control remoto de una bomba de agua.

# 3.2 Objetivos específicos

-Integrar el sensor ACS712 para medir el consumo de corriente eléctrica.

-Incorporar el sensor DS18B20 para registrar la temperatura.

-Utilizar el sensor MPU6050 para detectar movimientos y vibraciones.

-Implementar el sensor YF-S201 para medir el flujo de agua.

-Configurar el ESP32 para procesar las lecturas de los sensores.

-Establecer una conexión inalámbrica mediante Wi-Fi.

-Implementar la comunicación MQTT para transmitir información.

-Establecer umbrales para identificar posibles anomalías.

-Incorporar un mecanismo de control remoto para la bomba de agua.

-Realizar pruebas de funcionamiento y calibración de los sensores.

# 3.3 Alcance

El proyecto contempla la construcción física del prototipo, la integración de sensores, el procesamiento de información y la comunicación inalámbrica.

También considera la implementación de un mecanismo de control mediante MQTT, cuya recepción de comandos deberá integrarse y verificarse en el firmware final.
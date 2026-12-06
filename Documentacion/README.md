# Sistema de monitoreo y control de motor mediante ESP32

## Descripción del proyecto

Este proyecto consiste en desarrollar un prototipo de monitoreo de motor utilizando un ESP32 DevKit V1, sensores electrónicos y comunicación inalámbrica mediante el protocolo MQTT.

El sistema permite obtener información sobre diferentes variables de funcionamiento, como corriente eléctrica, temperatura, movimiento, vibraciones y flujo de agua. También permite controlar una bomba de agua mediante comandos enviados por MQTT.

## Componentes principales

- ESP32 DevKit V1.
- Sensor de corriente ACS712.
- Sensor de temperatura DS18B20.
- Sensor de movimiento MPU6050 (GY-521).
- Sensor de flujo de agua YF-S201.
- Mini bomba de agua DC.
- Módulo de potencia para controlar la bomba.

## Objetivo general

Desarrollar un prototipo capaz de monitorear diferentes variables relacionadas con el funcionamiento de un motor y permitir el control remoto de una bomba de agua mediante comunicación MQTT.

## Tecnologías utilizadas

- Arduino IDE.
- ESP32.
- Wi-Fi.
- MQTT.
- Sensores electrónicos.

## Documentación

1. [Introducción](01-introduccion.md)
2. [Objetivos](02-objetivos.md)
3. [Materiales](03-materiales.md)
4. [Conexiones](04-conexiones.md)
5. [Funcionamiento](05-funcionamiento.md)
6. [Pruebas de sensores](06-pruebas-sensores.md)
7. [Calibración del ACS712](07-calibracion-ACS712.md)
8. [Comunicación MQTT](08-comunicacion-MQTT.md)
9. [Resultados y conclusiones](09-resultados-y-conclusiones.md)

## Evidencias

En la carpeta `imagenes` se agregarán fotografías, capturas de pantalla y GIF que permitan observar el armado, las conexiones y las pruebas de funcionamiento del prototipo.

## Estado del proyecto

En desarrollo: pendiente de completar y validar las pruebas experimentales de los sensores y la comunicación MQTT.


## Mi participación en el proyecto

Mi participación en el proyecto consistió en documentar y describir las herramientas, componentes y sensores utilizados en el prototipo de monitoreo de motor. Me encargué de explicar la función de cada elemento, el proceso de conexión con el ESP32 y la manera en que los sensores contribuyen al funcionamiento del sistema.

También realicé la elaboración de tablas técnicas, documentación de conexiones, descripción de pruebas y organización de imágenes y evidencias en el repositorio de GitHub, con el objetivo de facilitar la comprensión del armado, funcionamiento y estructura del prototipo.

### Actividades realizadas

- Identificación y documentación de los materiales, herramientas y sensores.
- Descripción de la función de cada componente dentro del sistema.
- Documentación del proceso de conexión de los sensores con el ESP32.
- Elaboración de tablas de conexiones y especificaciones técnicas.
- Documentación de pruebas y procedimientos de calibración.
- Organización de imágenes y evidencias del proyecto.
- Elaboración y estructuración de archivos Markdown en GitHub.


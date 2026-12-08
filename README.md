@'
# Sistema web para monitoreo y detección de anomalías en un motor

Proyecto final de la asignatura **Desarrollo Web con Sistemas de Software (DWSSR)**. Consiste en desarrollar un prototipo IoT para monitorear el funcionamiento de una pequeña bomba de agua mediante un ESP32, sensores electrónicos, comunicación MQTT y una aplicación web.

El sistema recopila mediciones, las transmite a un servidor y las almacena en MongoDB para facilitar su consulta y análisis.

## Objetivo

Desarrollar un sistema web capaz de monitorear variables relacionadas con el funcionamiento de un motor pequeño y sentar las bases para detectar comportamientos anómalos.

También se busca comparar un método de detección de anomalías implementado en JavaScript con un sistema tradicional basado en umbrales.

El prototipo tiene fines académicos y no pretende sustituir equipos industriales de supervisión ni certificar diagnósticos mecánicos.

## Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| ESP32 DevKit V1 | Lectura y procesamiento de sensores |
| Arduino / PlatformIO | Desarrollo y carga del firmware |
| C++ | Programación del ESP32 |
| MQTT | Comunicación de telemetría |
| Mosquitto | Servidor MQTT |
| Node.js | Entorno de ejecución del backend |
| Express | Desarrollo de la API |
| MongoDB | Almacenamiento de mediciones |
| Mongoose | Modelado y conexión con MongoDB |
| Vite | Herramienta de desarrollo frontend |
| Tailwind CSS | Estilos de la interfaz web |
| JavaScript | Lógica de la aplicación y detección de anomalías |

## Componentes electrónicos

| Componente | Función |
|---|---|
| ESP32 DevKit V1 | Microcontrolador principal |
| Mini bomba de agua DC | Motor que se desea monitorear |
| ACS712 | Medición de corriente eléctrica |
| DHT11 | Medición de temperatura y humedad |
| HC-SR04 | Medición de distancia |
| Sensor de flujo de agua | Medición del flujo de agua |

## Arquitectura del sistema

El proyecto utiliza una arquitectura IoT dividida en las siguientes etapas:

1. **Adquisición de datos:** el ESP32 obtiene las mediciones de los sensores.
2. **Comunicación:** los datos se envían mediante MQTT al servidor Mosquitto.
3. **Backend:** Node.js y Express reciben y procesan la información.
4. **Almacenamiento:** MongoDB conserva los registros de telemetría.
5. **Interfaz web:** permite trabajar con la información recopilada.
6. **Detección de anomalías:** se contempla analizar las mediciones mediante algoritmos en JavaScript y compararlas con umbrales establecidos.

### Diagrama general

```text
Sensores electrónicos
        |
        v
    ESP32 DevKit
        |
        v
       MQTT
    Mosquitto
        |
        v
 Node.js + Express
        |
        v
     MongoDB
        |
        v
   Aplicación web
        |
        v
 Análisis de mediciones
 y detección de anomalías

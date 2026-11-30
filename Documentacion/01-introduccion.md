# 1.Introduccion

El presente proyecto consiste en el desarrollo de un prototipo de monitoreo de motor utilizando un microcontrolador ESP32 DevKit V1, sensores electrónicos y comunicación inalámbrica mediante el protocolo MQTT.

La finalidad del sistema es obtener información de diferentes variables que permiten observar las condiciones de funcionamiento de un motor. Para ello, se utilizan sensores encargados de medir la corriente eléctrica, la temperatura, las vibraciones y el flujo de agua.

El ESP32 funciona como unidad principal de procesamiento, ya que recibe las señales de los sensores, realiza los cálculos correspondientes y organiza la información para transmitirla mediante una conexión Wi-Fi hacia un servidor MQTT.

Además, el proyecto contempla la incorporación de un sistema de control remoto para una bomba de agua, mediante el cual se podrán enviar instrucciones de encendido y apagado.

La información recopilada permite identificar cambios en el comportamiento del prototipo y detectar posibles condiciones anormales de funcionamiento mediante límites establecidos en el programa.

# 2. Justificación

El monitoreo de motores permite observar diferentes condiciones que pueden afectar su funcionamiento. Variables como la corriente eléctrica, la temperatura y las vibraciones proporcionan información importante para evaluar el comportamiento de un equipo.

Por esta razón, se propone desarrollar un prototipo que integre sensores electrónicos y comunicación inalámbrica para facilitar la recopilación y supervisión de datos.

El uso del ESP32 permite concentrar las lecturas de los sensores y transmitirlas mediante MQTT, ofreciendo una alternativa para desarrollar sistemas de monitoreo y control de bajo costo.
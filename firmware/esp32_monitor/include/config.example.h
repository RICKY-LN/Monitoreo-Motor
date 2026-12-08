#pragma once

// Copia como config.h y completa SOLO ese archivo con los datos privados.
// config.h está excluido de Git.
#define WIFI_SSID "TU_RED_WIFI"
#define WIFI_PASSWORD "TU_CONTRASENA_WIFI"

// IP del equipo donde corre Mosquitto, alcanzable desde la red Wi-Fi del ESP32.
#define MQTT_HOST "192.168.1.100"
#define MQTT_PORT 1883
#define MQTT_USER ""
#define MQTT_PASSWORD ""
#define MQTT_TOPIC_TELEMETRY "motor/telemetria"

// ACS712: 5 A=185 mV/A; 20 A=100 mV/A; 30 A=66 mV/A.
#define ACS712_SENSITIVITY_MV_PER_A 185.0f
#define ACS712_ZERO_OUTPUT_V 2.500f

// Divisor 10 kOhm arriba y 20 kOhm abajo: Vadc = Vout * 20/(10+20).
#define ACS712_DIVIDER_RATIO 0.666667f

// Parámetros iniciales: calibrar con el montaje real.
#define MOTOR_ON_CURRENT_A 0.050f
#define MIN_FLOW_L_MIN 0.20f
#define FLOW_PULSES_PER_LITER 450.0f

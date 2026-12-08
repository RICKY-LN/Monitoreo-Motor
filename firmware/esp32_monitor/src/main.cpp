#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <time.h>
#include <math.h>
#include <string.h>

#include "config.h"

// Pines propuestos para ESP32 DevKit V1. Confirma el cableado real.
constexpr uint8_t PIN_ACS712 = 34; // Salida del divisor hacia ADC1
constexpr uint8_t PIN_DS18B20 = 4;
constexpr uint8_t PIN_FLOW = 27;
constexpr int PIN_SDA = 21;
constexpr int PIN_SCL = 22;

const char *DEVICE_ID = "bomba-01";
const char *RUN_ID = "normal-001"; // Cambiar para cada corrida experimental.

constexpr unsigned long TELEMETRY_INTERVAL_MS = 2000;
constexpr unsigned long MQTT_RETRY_INTERVAL_MS = 5000;
constexpr size_t CURRENT_SAMPLE_COUNT = 200;
constexpr size_t VIBRATION_SAMPLE_COUNT = 100;
constexpr float GRAVITY_M_S2 = 9.80665f;
constexpr time_t MIN_VALID_UNIX_TIME = 1700000000;

WiFiClient wifiClient;
PubSubClient mqttClient(wifiClient);
OneWire oneWire(PIN_DS18B20);
DallasTemperature temperatureSensor(&oneWire);
Adafruit_MPU6050 mpu;

volatile uint32_t flowPulseCount = 0;
float currentZeroSensorV = NAN;
bool mpuAvailable = false;
unsigned long lastTelemetryMs = 0;
unsigned long lastMqttAttemptMs = 0;

struct Measurements {
  float currentA;
  float temperatureC;
  float vibrationRmsG;
  float flowLMin;
};

void IRAM_ATTR countFlowPulse() {
  flowPulseCount++;
}

float readAdcVoltage() {
  return analogReadMilliVolts(PIN_ACS712) / 1000.0f;
}

// Mantén la bomba apagada al encender el ESP32 para medir el cero del ACS712.
void calibrateCurrentSensor() {
  Serial.println("Calibrando ACS712; mantén la bomba apagada.");
  double voltageSum = 0.0;
  constexpr size_t samples = 500;

  for (size_t i = 0; i < samples; i++) {
    voltageSum += readAdcVoltage() / ACS712_DIVIDER_RATIO;
    delay(2);
  }

  currentZeroSensorV = voltageSum / samples;
  Serial.print("Cero ACS712 medido: ");
  Serial.print(currentZeroSensorV, 3);
  Serial.println(" V");

  if (fabs(currentZeroSensorV - ACS712_ZERO_OUTPUT_V) > 0.4f) {
    Serial.println("Aviso: revisa modelo ACS712, divisor y cableado.");
  }
}

float readCurrentA() {
  if (!isfinite(currentZeroSensorV) || ACS712_DIVIDER_RATIO <= 0.0f) {
    return NAN;
  }

  double deltaSum = 0.0;
  for (size_t i = 0; i < CURRENT_SAMPLE_COUNT; i++) {
    const float sensorVoltage = readAdcVoltage() / ACS712_DIVIDER_RATIO;
    deltaSum += sensorVoltage - currentZeroSensorV;
    delayMicroseconds(1000);
  }

  const float sensitivityVPerA = ACS712_SENSITIVITY_MV_PER_A / 1000.0f;
  if (sensitivityVPerA <= 0.0f) return NAN;

  // Corriente DC de la bomba; se reporta magnitud sin dirección.
  return fabs(deltaSum / CURRENT_SAMPLE_COUNT) / sensitivityVPerA;
}

float readTemperatureC() {
  temperatureSensor.requestTemperatures();
  const float value = temperatureSensor.getTempCByIndex(0);
  if (value == DEVICE_DISCONNECTED_C || value < -55.0f || value > 125.0f) {
    return NAN;
  }
  return value;
}

float readVibrationRmsG() {
  if (!mpuAvailable) return NAN;

  double sx = 0, sy = 0, sz = 0;
  double sx2 = 0, sy2 = 0, sz2 = 0;

  for (size_t i = 0; i < VIBRATION_SAMPLE_COUNT; i++) {
    sensors_event_t acceleration, gyroscope, sensorTemperature;
    mpu.getEvent(&acceleration, &gyroscope, &sensorTemperature);
    const double x = acceleration.acceleration.x;
    const double y = acceleration.acceleration.y;
    const double z = acceleration.acceleration.z;
    sx += x; sy += y; sz += z;
    sx2 += x * x; sy2 += y * y; sz2 += z * z;
    delay(5);
  }

  const double n = VIBRATION_SAMPLE_COUNT;
  double vx = sx2 / n - (sx / n) * (sx / n);
  double vy = sy2 / n - (sy / n) * (sy / n);
  double vz = sz2 / n - (sz / n) * (sz / n);
  if (vx < 0) vx = 0;
  if (vy < 0) vy = 0;
  if (vz < 0) vz = 0;

  // RMS dinámico de tres ejes, removiendo la media que contiene gravedad.
  return sqrt(vx + vy + vz) / GRAVITY_M_S2;
}

float readFlowLMin(unsigned long elapsedMs) {
  noInterrupts();
  const uint32_t pulses = flowPulseCount;
  flowPulseCount = 0;
  interrupts();

  if (elapsedMs == 0 || FLOW_PULSES_PER_LITER <= 0.0f) return NAN;
  const float liters = pulses / FLOW_PULSES_PER_LITER;
  return liters / (elapsedMs / 60000.0f);
}

bool formatTimestamp(char *buffer, size_t size) {
  const time_t now = time(nullptr);
  if (now < MIN_VALID_UNIX_TIME) return false;
  struct tm utcTime;
  if (gmtime_r(&now, &utcTime) == nullptr) return false;
  return strftime(buffer, size, "%Y-%m-%dT%H:%M:%SZ", &utcTime) > 0;
}

void startWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Conectando a Wi-Fi: ");
  Serial.println(WIFI_SSID);
}

void keepMqttConnected() {
  if (mqttClient.connected() || WiFi.status() != WL_CONNECTED) return;
  const unsigned long now = millis();
  if (now - lastMqttAttemptMs < MQTT_RETRY_INTERVAL_MS) return;
  lastMqttAttemptMs = now;

  const String clientId = String("esp32-") + DEVICE_ID;
  bool connected;
  if (strlen(MQTT_USER) > 0) {
    connected = mqttClient.connect(clientId.c_str(), MQTT_USER, MQTT_PASSWORD);
  } else {
    connected = mqttClient.connect(clientId.c_str());
  }
  Serial.println(connected ? "Conectado al broker MQTT." : "No se pudo conectar a MQTT.");
  if (!connected) {
    Serial.print("Estado MQTT: ");
    Serial.println(mqttClient.state());
  }
}

void addMeasurement(JsonObject object, const char *key, float value) {
  if (isfinite(value)) object[key] = value;
  else object[key] = nullptr;
}

void publishMeasurements(const Measurements &m) {
  if (!mqttClient.connected()) return;
  char timestamp[25];
  if (!formatTimestamp(timestamp, sizeof(timestamp))) {
    Serial.println("Esperando sincronización NTP para enviar timestamp.");
    return;
  }

  StaticJsonDocument<768> document;
  document["deviceId"] = DEVICE_ID;
  document["timestamp"] = timestamp;
  document["runId"] = RUN_ID;
  document["motorOn"] = isfinite(m.currentA) && m.currentA >= MOTOR_ON_CURRENT_A;

  JsonObject readings = document.createNestedObject("measurements");
  addMeasurement(readings, "current_A", m.currentA);
  addMeasurement(readings, "temperature_C", m.temperatureC);
  addMeasurement(readings, "vibration_rms_g", m.vibrationRmsG);
  addMeasurement(readings, "flow_L_min", m.flowLMin);

  JsonObject units = document.createNestedObject("units");
  units["current_A"] = "A";
  units["temperature_C"] = "°C";
  units["vibration_rms_g"] = "g";
  units["flow_L_min"] = "L/min";

  char payload[768];
  const size_t length = serializeJson(document, payload, sizeof(payload));
  if (length == 0 || length >= sizeof(payload)) {
    Serial.println("Error al generar JSON.");
    return;
  }

  const bool sent = mqttClient.publish(
    MQTT_TOPIC_TELEMETRY,
    reinterpret_cast<const uint8_t *>(payload),
    static_cast<unsigned int>(length)
  );
  Serial.println(sent ? "Telemetría enviada:" : "Falló la publicación MQTT:");
  Serial.println(payload);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("Monitor de motor DWSSR");

  analogReadResolution(12);
  analogSetPinAttenuation(PIN_ACS712, ADC_11db);
  pinMode(PIN_FLOW, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_FLOW), countFlowPulse, FALLING);

  temperatureSensor.begin();
  temperatureSensor.setResolution(10);

  Wire.begin(PIN_SDA, PIN_SCL);
  mpuAvailable = mpu.begin();
  if (mpuAvailable) {
    mpu.setAccelerometerRange(MPU6050_RANGE_4_G);
    mpu.setGyroRange(MPU6050_RANGE_500_DEG);
    mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
    Serial.println("MPU6050 detectado.");
  } else {
    Serial.println("MPU6050 no detectado; vibración se enviará como null.");
  }

  calibrateCurrentSensor();
  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  mqttClient.setBufferSize(768);
  mqttClient.setKeepAlive(30);
  configTime(0, 0, "pool.ntp.org", "time.nist.gov");
  startWiFi();
  lastTelemetryMs = millis();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    static unsigned long lastWiFiRetryMs = 0;
    if (millis() - lastWiFiRetryMs >= 10000) {
      lastWiFiRetryMs = millis();
      startWiFi();
    }
  }

  keepMqttConnected();
  mqttClient.loop();

  const unsigned long now = millis();
  if (now - lastTelemetryMs >= TELEMETRY_INTERVAL_MS) {
    const unsigned long elapsed = now - lastTelemetryMs;
    lastTelemetryMs = now;

    Measurements m;
    m.currentA = readCurrentA();
    m.temperatureC = readTemperatureC();
    m.vibrationRmsG = readVibrationRmsG();
    m.flowLMin = readFlowLMin(elapsed);
    publishMeasurements(m);
  }
  delay(5);
}

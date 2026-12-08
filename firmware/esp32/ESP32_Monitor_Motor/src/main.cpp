
#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include <math.h>

// ==========================================
// CONFIGURACION WIFI
// ==========================================

const char* WIFI_SSID = "Ricky";
const char* WIFI_PASSWORD = "987654321";

// ==========================================
// CONFIGURACION MQTT
// ==========================================

const char* MQTT_SERVER = "172.28.35.187";
const int MQTT_PORT = 1883;

const char* MQTT_TOPIC = "motor/esp32/telemetria";
const char* MQTT_STATUS_TOPIC = "motor/esp32/estado";

// ==========================================
// PINES ESP32
// ==========================================

#define ACS_PIN 34

#define DHT_PIN 4
#define DHT_TYPE DHT11

#define TRIG_PIN 5
#define ECHO_PIN 18

#define FLOW_PIN 27

// ==========================================
// CONFIGURACION DE SENSORES
// ==========================================

DHT dht(DHT_PIN, DHT_TYPE);

WiFiClient espClient;
PubSubClient mqttClient(espClient);

// ==========================================
// PARAMETROS DEL SISTEMA
// ==========================================

const unsigned long INTERVALO = 3000;

const float LIMITE_CORRIENTE = 6.7;

// ACS712 de 20 A: sensibilidad nominal 100 mV/A.
// Confirma la variante y calibra contra una referencia.
const float SENSIBILIDAD = 0.100;

// Constante inicial del sensor de flujo.
// Debe verificarse experimentalmente.
const float PULSOS_POR_LITRO = 450.0;

// Limites iniciales del flujo
const float FLUJO_MINIMO = 2.0;
const float FLUJO_MAXIMO = 10.0;

// Rango aceptado del HC-SR04
const float DISTANCIA_MINIMA = 2.0;
const float DISTANCIA_MAXIMA = 10.0;

// ==========================================
// VARIABLES GLOBALES
// ==========================================

volatile unsigned long pulsosFlujo = 0;

unsigned long pulsosAnteriores = 0;
unsigned long tiempoAnterior = 0;

float volumenTotal = 0.0;
float corrienteOffset = 0.0;

// ==========================================
// INTERRUPCION SENSOR DE FLUJO
// ==========================================

void IRAM_ATTR contarPulsos() {
  pulsosFlujo++;
}

// ==========================================
// CALIBRACION ACS712
// ==========================================

void calibrarCorriente() {

  long suma = 0;
  const int muestras = 500;

  Serial.println("Calibrando ACS712...");
  Serial.println("Mantener motor apagado.");

  for (int i = 0; i < muestras; i++) {
    suma += analogReadMilliVolts(ACS_PIN);
    delay(2);
  }

  corrienteOffset = (float)suma / muestras;

  Serial.print("Offset: ");
  Serial.print(corrienteOffset);
  Serial.println(" mV");
}

// ==========================================
// LECTURA DE CORRIENTE
// ==========================================

float leerCorriente() {

  const int muestras = 200;
  float sumaCuadrados = 0.0;

  for (int i = 0; i < muestras; i++) {

    float voltaje = analogReadMilliVolts(ACS_PIN);

    float diferencia =
      (voltaje - corrienteOffset) / 1000.0;

    float corriente =
      diferencia / SENSIBILIDAD;

    sumaCuadrados += corriente * corriente;

    delayMicroseconds(200);
  }

  return sqrt(sumaCuadrados / muestras);
}

// ==========================================
// LECTURA DHT11
// ==========================================

float leerTemperatura() {
  return dht.readTemperature();
}

float leerHumedad() {
  return dht.readHumidity();
}

// ==========================================
// LECTURA HC-SR04
// ==========================================

float leerDistancia() {

  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);

  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);

  digitalWrite(TRIG_PIN, LOW);

  unsigned long duracion =
    pulseIn(ECHO_PIN, HIGH, 30000);

  if (duracion == 0) {
    return NAN;
  }

  float distancia = duracion * 0.0343 / 2.0;

  if (distancia < DISTANCIA_MINIMA ||
      distancia > DISTANCIA_MAXIMA) {
    return NAN;
  }

  return distancia;
}

// ==========================================
// LECTURA SENSOR DE FLUJO
// ==========================================

float leerFlujo(float segundos) {

  noInterrupts();
  unsigned long pulsosActuales = pulsosFlujo;
  interrupts();

  unsigned long pulsos =
    pulsosActuales - pulsosAnteriores;

  pulsosAnteriores = pulsosActuales;

  float litros =
    pulsos / PULSOS_POR_LITRO;

  volumenTotal += litros;

  return (litros / segundos) * 60.0;
}

// ==========================================
// CONEXION WIFI
// ==========================================

void conectarWiFi() {

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.print("Conectando WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi conectado");

  Serial.print("IP ESP32: ");
  Serial.println(WiFi.localIP());
}

// ==========================================
// CONEXION MQTT
// ==========================================

void conectarMQTT() {

  while (!mqttClient.connected()) {

    Serial.print("Conectando MQTT...");

    String clientId = "ESP32-Motor-";
    clientId += String((uint32_t)ESP.getEfuseMac(), HEX);

    if (mqttClient.connect(clientId.c_str())) {

      Serial.println(" conectado");

      mqttClient.publish(
        MQTT_STATUS_TOPIC,
        "ESP32 conectado"
      );

    } else {

      Serial.print(" Error: ");
      Serial.println(mqttClient.state());

      delay(3000);
    }
  }
}

// ==========================================
// PUBLICAR TELEMETRIA
// ==========================================

void publicarDatos(
  float corriente,
  float temperatura,
  float humedad,
  float distancia,
  float flujo,
  const char* estado,
  const char* estadoFlujo
) {

  char mensaje[450];

  char temperaturaTexto[16];
  char humedadTexto[16];
  char distanciaTexto[16];

  if (isnan(temperatura)) {
    strcpy(temperaturaTexto, "null");
  } else {
    snprintf(temperaturaTexto, sizeof(temperaturaTexto),
             "%.2f", temperatura);
  }

  if (isnan(humedad)) {
    strcpy(humedadTexto, "null");
  } else {
    snprintf(humedadTexto, sizeof(humedadTexto),
             "%.2f", humedad);
  }

  if (isnan(distancia)) {
    strcpy(distanciaTexto, "null");
  } else {
    snprintf(distanciaTexto, sizeof(distanciaTexto),
             "%.2f", distancia);
  }

  snprintf(
    mensaje,
    sizeof(mensaje),
    "{"
      "\"dispositivo\":\"ESP32\","
      "\"estado\":\"%s\","
      "\"estado_flujo\":\"%s\","
      "\"tiempo_ms\":%lu,"
      "\"corriente\":%.3f,"
      "\"temperatura\":%s,"
      "\"humedad\":%s,"
      "\"distancia_cm\":%s,"
      "\"flujo\":%.3f,"
      "\"volumen_total\":%.3f"
    "}",
    estado,
    estadoFlujo,
    millis(),
    corriente,
    temperaturaTexto,
    humedadTexto,
    distanciaTexto,
    flujo,
    volumenTotal
  );

  Serial.println();
  Serial.println("========== TELEMETRIA ==========");
  Serial.println(mensaje);

  if (mqttClient.publish(MQTT_TOPIC, mensaje)) {
    Serial.println("MQTT: Mensaje enviado");
  } else {
    Serial.println("MQTT: Error al enviar");
  }

  Serial.println("================================");
}

// ==========================================
// CONFIGURACION INICIAL
// ==========================================

void setup() {

  Serial.begin(115200);

  pinMode(ACS_PIN, INPUT);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(FLOW_PIN, INPUT_PULLUP);

  dht.begin();

  attachInterrupt(
    digitalPinToInterrupt(FLOW_PIN),
    contarPulsos,
    RISING
  );

  analogReadResolution(12);
  analogSetPinAttenuation(ACS_PIN, ADC_11db);

  Serial.println();
  Serial.println("================================");
  Serial.println(" SISTEMA DE MONITOREO DE MOTOR");
  Serial.println(" ESP32 DEVKIT V1");
  Serial.println("================================");

  conectarWiFi();

  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);
  mqttClient.setBufferSize(512);

  conectarMQTT();

  calibrarCorriente();

  tiempoAnterior = millis();

  Serial.println("Sistema iniciado correctamente.");
}

// ==========================================
// CICLO PRINCIPAL
// ==========================================

void loop() {

  if (WiFi.status() != WL_CONNECTED) {
    conectarWiFi();
  }

  if (!mqttClient.connected()) {
    conectarMQTT();
  }

  mqttClient.loop();

  unsigned long tiempoActual = millis();

  if (tiempoActual - tiempoAnterior >= INTERVALO) {

    float segundos =
      (tiempoActual - tiempoAnterior) / 1000.0;

    tiempoAnterior = tiempoActual;

    // Lectura de sensores
    float corriente = leerCorriente();
    float temperatura = leerTemperatura();
    float humedad = leerHumedad();
    float distancia = leerDistancia();
    float flujo = leerFlujo(segundos);

    // ======================================
    // ESTADO DEL MOTOR
    // ======================================

    const char* estado = "operativo";

    if (corriente > LIMITE_CORRIENTE) {
      estado = "sobrecorriente";
    }

    // ======================================
    // ESTADO DEL FLUJO
    // ======================================

    const char* estadoFlujo = "normal";

    if (flujo <= 0.0) {
      estadoFlujo = "sin_flujo";
    }
    else if (flujo < FLUJO_MINIMO) {
      estadoFlujo = "flujo_bajo";
    }
    else if (flujo > FLUJO_MAXIMO) {
      estadoFlujo = "flujo_alto";
    }

    // ======================================
    // MOSTRAR RESULTADOS
    // ======================================

    Serial.println();
    Serial.println("========== MEDICIONES ==========");

    Serial.print("Corriente: ");
    Serial.print(corriente, 3);
    Serial.println(" A");

    Serial.print("Limite de corriente: ");
    Serial.print(LIMITE_CORRIENTE);
    Serial.println(" A");

    Serial.print("Estado del motor: ");
    Serial.println(estado);

    Serial.print("Temperatura: ");

    if (isnan(temperatura)) {
      Serial.println("Sin lectura");
    } else {
      Serial.print(temperatura, 2);
      Serial.println(" °C");
    }

    Serial.print("Humedad: ");

    if (isnan(humedad)) {
      Serial.println("Sin lectura");
    } else {
      Serial.print(humedad, 2);
      Serial.println(" %");
    }

    Serial.print("Distancia: ");

    if (isnan(distancia)) {
      Serial.println("Sin eco / Fuera de rango");
    } else {
      Serial.print(distancia, 2);
      Serial.println(" cm");
    }

    Serial.print("Flujo: ");
    Serial.print(flujo, 3);
    Serial.println(" L/min");

    Serial.print("Estado del flujo: ");
    Serial.println(estadoFlujo);

    Serial.print("Volumen acumulado: ");
    Serial.print(volumenTotal, 3);
    Serial.println(" L");

    Serial.println("--------------------------------");

    // ======================================
    // ENVIAR DATOS A MQTT
    // ======================================

    publicarDatos(
      corriente,
      temperatura,
      humedad,
      distancia,
      flujo,
      estado,
      estadoFlujo
    );
  }
}

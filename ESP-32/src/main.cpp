
#include <Arduino.h>
#include <Wire.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <math.h>

// =====================================================
// 1. CONFIGURACION DE PINES
// =====================================================

#define ACS_PIN       34
#define ONE_WIRE_BUS  4
#define FLOW_PIN      27

#define SDA_PIN       21
#define SCL_PIN       22
#define MPU_ADDR      0x68

// =====================================================
// 2. CONFIGURACION DE SENSORES
// =====================================================

const float ACS_SENSITIVITY = 0.111;
const float FLOW_PULSES_PER_LITER = 450.0;
const float MPU_SENSITIVITY = 8192.0;

const unsigned long READING_INTERVAL = 3000;

// =====================================================
// 3. UMBRALES DE ANOMALIAS
// =====================================================

const float MAX_CURRENT = 1.20;
const float MAX_TEMPERATURE = 45.0;
const float MAX_VIBRATION = 0.30;
const float MIN_FLOW = 0.50;

// =====================================================
// 4. OBJETOS Y VARIABLES
// =====================================================

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature temperatureSensor(&oneWire);

volatile unsigned long flowPulses = 0;

unsigned long previousFlowPulses = 0;
unsigned long lastFlowTime = 0;
unsigned long lastReading = 0;

float flowRate = 0.0;
float totalLiters = 0.0;

float currentOffset = 0.0;

float motorCurrent = 0.0;
float motorTemperature = NAN;
float vibration = NAN;

// =====================================================
// 5. INTERRUPCION DEL SENSOR DE FLUJO
// =====================================================

void IRAM_ATTR flowInterrupt() {
    flowPulses++;
}

// =====================================================
// 6. FUNCIONES DEL MPU6050
// =====================================================

void writeMPURegister(uint8_t reg, uint8_t value) {

    Wire.beginTransmission(MPU_ADDR);
    Wire.write(reg);
    Wire.write(value);

    uint8_t error = Wire.endTransmission();

    if (error != 0) {
        Serial.println("Error escribiendo en MPU6050");
    }
}

bool readMPUAcceleration(int16_t &ax, int16_t &ay, int16_t &az) {

    Wire.beginTransmission(MPU_ADDR);
    Wire.write(0x3B);

    if (Wire.endTransmission(false) != 0) {
        return false;
    }

    uint8_t received = Wire.requestFrom(MPU_ADDR, (uint8_t)6);

    if (received != 6 || Wire.available() < 6) {
        return false;
    }

    uint8_t axHigh = Wire.read();
    uint8_t axLow = Wire.read();

    uint8_t ayHigh = Wire.read();
    uint8_t ayLow = Wire.read();

    uint8_t azHigh = Wire.read();
    uint8_t azLow = Wire.read();

    ax = (int16_t)(((uint16_t)axHigh << 8) | axLow);
    ay = (int16_t)(((uint16_t)ayHigh << 8) | ayLow);
    az = (int16_t)(((uint16_t)azHigh << 8) | azLow);

    return true;
}

// =====================================================
// 7. INICIALIZAR MPU6050
// =====================================================

bool initializeMPU() {

    Serial.println("\nInicializando MPU6050...");

    writeMPURegister(0x6B, 0x00);
    delay(100);

    writeMPURegister(0x1C, 0x08);
    writeMPURegister(0x1A, 0x03);

    delay(100);

    int16_t ax, ay, az;

    if (readMPUAcceleration(ax, ay, az)) {
        Serial.println("MPU: Lectura I2C correcta");
        return true;
    }

    Serial.println("ERROR: No se pudo leer el MPU");

    return false;
}

// =====================================================
// 8. CALIBRACION ACS712
// =====================================================

void calibrateCurrent() {

    Serial.println("\nCalibrando ACS712...");
    Serial.println("Mantenga el motor APAGADO.");

    delay(2000);

    long sum = 0;

    const int samples = 500;

    for (int i = 0; i < samples; i++) {
        sum += analogReadMilliVolts(ACS_PIN);
        delay(2);
    }

    currentOffset = (float)sum / samples;

    Serial.print("Voltaje de referencia: ");
    Serial.print(currentOffset);
    Serial.println(" mV");

    Serial.println("Calibracion terminada.");
}

// =====================================================
// 9. LECTURA ACS712
// =====================================================

float readCurrent() {

    const int samples = 300;

    double sumSquares = 0;

    for (int i = 0; i < samples; i++) {

        float voltage = analogReadMilliVolts(ACS_PIN);

        float difference = voltage - currentOffset;

        sumSquares += difference * difference;

        delayMicroseconds(500);
    }

    float rmsVoltage = sqrt(sumSquares / samples);

    float current = rmsVoltage /
                    (ACS_SENSITIVITY * 1000.0);

    return current;
}

// =====================================================
// 10. LECTURA DS18B20
// =====================================================

float readTemperature() {

    temperatureSensor.requestTemperatures();

    float temperature = temperatureSensor.getTempCByIndex(0);

    if (temperature == DEVICE_DISCONNECTED_C) {

        Serial.println("ERROR: DS18B20 desconectado");

        return NAN;
    }

    return temperature;
}

// =====================================================
// 11. CALCULO DE VIBRACION MPU6050
// =====================================================

float readVibration() {

    const int samples = 100;

    float axValues[samples];
    float ayValues[samples];
    float azValues[samples];

    float meanX = 0;
    float meanY = 0;
    float meanZ = 0;

    int validSamples = 0;

    for (int i = 0; i < samples; i++) {

        int16_t ax, ay, az;

        if (readMPUAcceleration(ax, ay, az)) {

            axValues[validSamples] = ax / MPU_SENSITIVITY;
            ayValues[validSamples] = ay / MPU_SENSITIVITY;
            azValues[validSamples] = az / MPU_SENSITIVITY;

            meanX += axValues[validSamples];
            meanY += ayValues[validSamples];
            meanZ += azValues[validSamples];

            validSamples++;
        }

        delay(5);
    }

    if (validSamples < 10) {

        Serial.println("ERROR: Lecturas insuficientes del MPU");

        return NAN;
    }

    meanX /= validSamples;
    meanY /= validSamples;
    meanZ /= validSamples;

    double sumSquares = 0;

    for (int i = 0; i < validSamples; i++) {

        float dx = axValues[i] - meanX;
        float dy = ayValues[i] - meanY;
        float dz = azValues[i] - meanZ;

        sumSquares += dx * dx + dy * dy + dz * dz;
    }

    float vibrationRMS = sqrt(sumSquares / validSamples);

    return vibrationRMS;
}

// =====================================================
// 12. CALCULO DEL FLUJO Y VOLUMEN
// =====================================================

void calculateFlow() {

    unsigned long currentTime = millis();

    unsigned long elapsed = currentTime - lastFlowTime;

    if (elapsed >= READING_INTERVAL) {

        noInterrupts();
        unsigned long currentPulses = flowPulses;
        interrupts();

        unsigned long pulses = currentPulses - previousFlowPulses;

        float seconds = elapsed / 1000.0;

        flowRate = (pulses / FLOW_PULSES_PER_LITER) *
                   (60.0 / seconds);

        totalLiters += pulses / FLOW_PULSES_PER_LITER;

        previousFlowPulses = currentPulses;

        lastFlowTime = currentTime;
    }
}

// =====================================================
// 13. DETECCION DE ANOMALIAS
// =====================================================

void detectAnomalies() {

    Serial.println("\n========== ANALISIS DEL MOTOR ==========");

    bool anomaly = false;

    if (motorCurrent > MAX_CURRENT) {

        Serial.println("ALERTA: Corriente elevada");

        anomaly = true;
    }

    if (!isnan(motorTemperature) &&
        motorTemperature > MAX_TEMPERATURE) {

        Serial.println("ALERTA: Temperatura elevada");

        anomaly = true;
    }

    if (!isnan(vibration) &&
        vibration > MAX_VIBRATION) {

        Serial.println("ALERTA: Vibracion elevada");

        anomaly = true;
    }

    if (flowRate < MIN_FLOW) {

        Serial.println("ALERTA: Flujo de agua bajo");

        anomaly = true;
    }

    if (anomaly) {
        Serial.println("ESTADO: Se detectaron anomalias");
    } else {
        Serial.println("ESTADO: Funcionamiento normal");
    }
}

// =====================================================
// 14. MOSTRAR RESULTADOS EN MONITOR SERIE
// =====================================================

void showResults() {

    Serial.println("\n\n");

    Serial.println("========================================");
    Serial.println("       MONITOREO DE MOTOR ESP32");
    Serial.println("========================================");

    Serial.print("Corriente: ");
    Serial.print(motorCurrent, 3);
    Serial.println(" A");

    Serial.print("Temperatura: ");

    if (isnan(motorTemperature)) {
        Serial.println("ERROR DE SENSOR");
    } else {
        Serial.print(motorTemperature, 2);
        Serial.println(" C");
    }

    Serial.print("Vibracion RMS: ");

    if (isnan(vibration)) {
        Serial.println("ERROR DE SENSOR");
    } else {
        Serial.print(vibration, 4);
        Serial.println(" g");
    }

    Serial.print("Flujo: ");
    Serial.print(flowRate, 2);
    Serial.println(" L/min");

    Serial.print("Volumen acumulado: ");
    Serial.print(totalLiters, 3);
    Serial.println(" L");

    detectAnomalies();

    Serial.println("========================================");

    Serial.println("Siguiente reporte en aproximadamente 3 segundos.");
}

// =====================================================
// 15. CONFIGURACION INICIAL
// =====================================================

void setup() {

    Serial.begin(115200);

    delay(1000);

    Serial.println("\n");

    Serial.println("========================================");
    Serial.println("     SISTEMA DE MONITOREO DE MOTOR");
    Serial.println("========================================");

    // Configuracion ADC
    analogReadResolution(12);

    analogSetPinAttenuation(ACS_PIN, ADC_11db);

    // Inicializar temperatura
    temperatureSensor.begin();

    // Inicializar flujo
    pinMode(FLOW_PIN, INPUT_PULLUP);

    attachInterrupt(
        digitalPinToInterrupt(FLOW_PIN),
        flowInterrupt,
        RISING
    );

    // Inicializar comunicacion I2C
    Wire.begin(SDA_PIN, SCL_PIN);

    Wire.setClock(100000);

    // Inicializar MPU
    bool mpuReady = initializeMPU();

    // Calibrar ACS712
    calibrateCurrent();

    lastFlowTime = millis();

    lastReading = millis();

    Serial.println("\nSistema iniciado correctamente.");

    if (!mpuReady) {
        Serial.println("ADVERTENCIA: Revisar MPU6050.");
    }

    Serial.println("Intervalo de reporte: 3 segundos.");
}

// =====================================================
// 16. BUCLE PRINCIPAL
// =====================================================

void loop() {

    // Actualizar flujo
    calculateFlow();

    unsigned long now = millis();

    // Ejecutar reporte cada 3 segundos
    if (now - lastReading >= READING_INTERVAL) {

        lastReading = now;

        // Leer corriente
        motorCurrent = readCurrent();

        // Leer temperatura
        motorTemperature = readTemperature();

        // Leer vibracion
        vibration = readVibration();

        // Actualizar flujo
        calculateFlow();

        // Mostrar reporte
        showResults();
    }
}

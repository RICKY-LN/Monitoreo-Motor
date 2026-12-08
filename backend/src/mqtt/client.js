
const mqtt = require("mqtt");
const Medicion = require("../models/Medicion");

let client;

function convertirNumero(valor) {
    if (valor === null || valor === undefined || valor === "") {
        return null;
    }

    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : null;
}

function connectMQTT() {
    client = mqtt.connect(process.env.MQTT_HOST, {
        reconnectPeriod: 3000,
        connectTimeout: 10000
    });

    client.on("connect", () => {
        console.log("Conectado al broker MQTT");

        client.subscribe(process.env.MQTT_TOPIC, (error) => {
            if (error) {
                console.error("Error al suscribirse:", error.message);
            } else {
                console.log("Suscrito al tema:", process.env.MQTT_TOPIC);
            }
        });
    });

    client.on("message", async (topic, message) => {
        try {
            const datos = JSON.parse(message.toString());

            console.log("\n========== DATOS DEL MOTOR ==========");
            console.log("Tema:", topic);
            console.log("Dispositivo:", datos.dispositivo);
            console.log("Corriente:", datos.corriente, "A");
            console.log("Temperatura:", datos.temperatura, "°C");
            console.log("Humedad:", datos.humedad, "%");
            console.log("Distancia:", datos.distancia_cm, "cm");
            console.log("Flujo:", datos.flujo, "L/min");
            console.log("=====================================");

            if (!datos.dispositivo) {
                console.log("Medición descartada: falta el dispositivo.");
                return;
            }

            const medicion = new Medicion({
                dispositivo: datos.dispositivo,
                estado: datos.estado,
                tiempo_ms: convertirNumero(datos.tiempo_ms),
                corriente: convertirNumero(datos.corriente),
                temperatura: convertirNumero(datos.temperatura),
                humedad: convertirNumero(datos.humedad),
                distancia_cm: convertirNumero(datos.distancia_cm),
                flujo: convertirNumero(datos.flujo),
                volumen_total: convertirNumero(datos.volumen_total)
            });

            await medicion.save();

            console.log("Medición guardada correctamente en MongoDB");

        } catch (error) {
            console.error(
                "Error al procesar o guardar medición:",
                error.message
            );
        }
    });

    client.on("error", (error) => {
        console.error("Error MQTT:", error.message);
    });

    client.on("reconnect", () => {
        console.log("Intentando reconectar con MQTT...");
    });

    return client;
}

function getMQTTClient() {
    return client;
}

module.exports = {
    connectMQTT,
    getMQTTClient
};


const mongoose = require("mongoose");

const medicionSchema = new mongoose.Schema({
    dispositivo: {
        type: String,
        required: true
    },
    estado: String,
    tiempo_ms: Number,
    corriente: Number,

    // Sensor DHT11
    temperatura: {
        type: Number,
        default: null
    },
    humedad: {
        type: Number,
        default: null
    },

    // Sensor ultrasónico HC-SR04
    distancia_cm: {
        type: Number,
        default: null
    },

    // Sensor de flujo
    flujo: Number,
    volumen_total: Number,

    fecha: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Medicion", medicionSchema);

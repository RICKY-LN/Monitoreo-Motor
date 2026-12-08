
require("dotenv").config();

const express = require("express");
const cors = require("cors");

// Conexiones
const conectarDB = require("./config/database");
const { connectMQTT } = require("./mqtt/client");

// Rutas
const medicionesRoutes = require("./routes/mediciones");

const app = express();

// Configuración de Express
app.use(cors());
app.use(express.json());

// Ruta principal
app.get("/", (req, res) => {
    res.json({
        proyecto: "Sistema de monitoreo de motor",
        estado: "Backend funcionando",
        tecnologia: "Node.js + Express + MQTT + MongoDB"
    });
});

// Ruta para comprobar el estado del servidor
app.get("/api/estado", (req, res) => {
    res.json({
        servidor: "Activo",
        mqtt: "Configurado",
        mongodb: "Configurado",
        fecha: new Date()
    });
});

// Ruta para consultar mediciones
app.use("/api/mediciones", medicionesRoutes);

// Ruta para páginas no encontradas
app.use((req, res) => {
    res.status(404).json({
        mensaje: "Ruta no encontrada"
    });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
    console.log("================================");
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
    console.log("================================");

    await conectarDB();

    connectMQTT();
});

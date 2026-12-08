
const express = require("express");
const router = express.Router();

const Medicion = require("../models/Medicion");

// Consultar las últimas mediciones
router.get("/", async (req, res) => {
    try {
        let limite = parseInt(req.query.limite) || 50;

        // Evitar consultas demasiado grandes
        limite = Math.min(Math.max(limite, 1), 100);

        const mediciones = await Medicion.find()
            .sort({ fecha: -1 })
            .limit(limite);

        res.json({
            total: mediciones.length,
            mediciones
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar las mediciones",
            error: error.message
        });
    }
});

// Consultar la cantidad total de registros
router.get("/total", async (req, res) => {
    try {
        const total = await Medicion.countDocuments();

        res.json({
            total
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar el total",
            error: error.message
        });
    }
});

module.exports = router;

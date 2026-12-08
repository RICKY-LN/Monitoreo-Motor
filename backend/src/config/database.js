
const mongoose = require("mongoose");

const conectarDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("================================");
        console.log(" MongoDB conectado correctamente");
        console.log(" Base de datos: monitor_motor");
        console.log("================================");

    } catch (error) {
        console.error("Error al conectar MongoDB:", error.message);
    }
};

module.exports = conectarDB;

// Importar biblioteca de modelado para MongoDB
import mongoose from 'mongoose';

export const conectarDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;

    // Validar que exista la variable antes de intentar la conexión
    if (!uri) {
      throw new Error('La variable MONGODB_URI no está definida en el archivo .env');
    }

    const conexion = await mongoose.connect(uri);
    console.log(`MongoDB conectado en: ${conexion.connection.host}`);
  } catch (error) {
    console.error(`Error al conectar con MongoDB: ${error.message}`);
    process.exit(1);
  }
};
// Importar biblioteca de modelado para MongoDB
import mongoose from 'mongoose';

const medicionSchema = new mongoose.Schema({
  motor_id: { type: String, required: true, index: true },
  corrida_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Corrida', default: null, index: true },
  timestamp_sensor: { type: Date, required: true },
  timestamp_servidor: { type: Date, default: Date.now },
  etiqueta_real: {
    type: String,
    enum: ['normal', 'anomalia_inducida', 'sin_etiquetar'],
    default: 'sin_etiquetar'
  },
  lecturas: {
    corriente: { type: mongoose.Schema.Types.Mixed, required: true },
    vibracion: { type: mongoose.Schema.Types.Mixed, required: true },
    temperatura: { type: mongoose.Schema.Types.Mixed, required: true }
  },
  deteccion: {
    umbrales: { type: mongoose.Schema.Types.Mixed, default: null },
    algoritmo_anomalia: { type: mongoose.Schema.Types.Mixed, default: null }
  }
});

export default mongoose.model('Medicion', medicionSchema);
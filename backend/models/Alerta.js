// Importar biblioteca de modelado para MongoDB
import mongoose from 'mongoose';

const alertaSchema = new mongoose.Schema({
  motor_id: { type: String, required: true, index: true },
  corrida_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Corrida', default: null },
  medicion_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicion', required: true },
  origen_detector: { type: String, enum: ['umbrales', 'algoritmo_anomalia'], required: true },
  variables_afectadas: [{ type: String }],
  score: { type: Number, default: null },
  timestamp_deteccion: { type: Date, default: Date.now }
});

export default mongoose.model('Alerta', alertaSchema);
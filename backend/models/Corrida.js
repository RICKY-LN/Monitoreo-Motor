// Importar biblioteca de modelado para MongoDB
import mongoose from 'mongoose';

const corridaSchema = new mongoose.Schema({
  motor_id: { type: String, required: true, trim: true },
  nombre: { type: String, required: true, trim: true },
  condicion: {
    type: String,
    enum: ['normal', 'anomalia_inducida', 'falla_real'],
    required: true
  },
  activa: { type: Boolean, default: true },
  fecha_inicio: { type: Date, default: Date.now },
  fecha_fin: { type: Date, default: null },
  notas: { type: String, default: '' }
}, {
  timestamps: true
});

export default mongoose.model('Corrida', corridaSchema);
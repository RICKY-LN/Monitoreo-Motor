// Importar modelos necesarios para gestionar corridas y consultar su historial
import Corrida from '../models/Corrida.js';
import Medicion from '../models/Medicion.js';
import Alerta from '../models/Alerta.js';

// Iniciar una nueva corrida experimental (desactivando cualquier otra previa del mismo motor)
export const iniciarCorrida = async (req, res) => {
  try {
    const { motor_id, nombre, condicion, notas } = req.body;

    // Validar campos obligatorios
    if (!motor_id || !nombre || !condicion) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Los campos motor_id, nombre y condicion son obligatorios'
      });
    }

    // Cerrar cualquier corrida que haya quedado activa previamente para este motor
    await Corrida.updateMany(
      { motor_id, activa: true },
      { $set: { activa: false, fecha_fin: new Date() } }
    );

    // Crear y guardar la nueva corrida activa
    const nuevaCorrida = await Corrida.create({
      motor_id,
      nombre,
      condicion,
      notas: notas || '',
      activa: true,
      fecha_inicio: new Date()
    });

    return res.status(201).json({
      ok: true,
      corrida: nuevaCorrida
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al iniciar la corrida',
      error: error.message
    });
  }
};

// Finalizar una corrida activa por su ID
export const finalizarCorrida = async (req, res) => {
  try {
    const { id } = req.params;

    const corridaActualizada = await Corrida.findByIdAndUpdate(
      id,
      { $set: { activa: false, fecha_fin: new Date() } },
      { new: true }
    );

    if (!corridaActualizada) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Corrida no encontrada'
      });
    }

    return res.json({
      ok: true,
      corrida: corridaActualizada
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al finalizar la corrida',
      error: error.message
    });
  }
};

// Obtener todas las corridas registradas (ordenadas de la más reciente a la más antigua)
export const obtenerCorridas = async (req, res) => {
  try {
    const { motor_id } = req.query;
    const filtro = motor_id ? { motor_id } : {};

    const corridas = await Corrida.find(filtro).sort({ fecha_inicio: -1 });

    return res.json({
      ok: true,
      total: corridas.length,
      corridas
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al consultar corridas',
      error: error.message
    });
  }
};

// Obtener mediciones históricas (filtradas por corridaId y con límite opcional)
export const obtenerMediciones = async (req, res) => {
  try {
    const { corridaId, limite = 500 } = req.query;
    const filtro = corridaId ? { corrida_id: corridaId } : {};

    const mediciones = await Medicion.find(filtro)
      .sort({ timestamp_sensor: 1 })
      .limit(Number(limite));

    return res.json({
      ok: true,
      total: mediciones.length,
      mediciones
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al consultar mediciones',
      error: error.message
    });
  }
};

// Obtener alertas registradas (filtradas opcionalmente por corridaId)
export const obtenerAlertas = async (req, res) => {
  try {
    const { corridaId } = req.query;
    const filtro = corridaId ? { corrida_id: corridaId } : {};

    const alertas = await Alerta.find(filtro).sort({ timestamp_deteccion: -1 });

    return res.json({
      ok: true,
      total: alertas.length,
      alertas
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al consultar alertas',
      error: error.message
    });
  }
};
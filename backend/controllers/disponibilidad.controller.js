const consultaService = require('../services/consulta.service');

function listarDisponibilidad(req, res, next) {
  try {
    const { medicoId, fecha, especialidad } = req.query;
    const data = consultaService.obtenerDisponibilidad({ medicoId, fecha, especialidad });

    res.status(200).json({
      success: true,
      message: 'Horarios de disponibilidad consultados correctamente',
      data
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarDisponibilidad
};

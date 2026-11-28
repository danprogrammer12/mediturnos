const consultaService = require('../services/consulta.service');

function listarMedicos(req, res, next) {
  try {
    const { especialidad, nombre, disponible } = req.query;
    const data = consultaService.obtenerMedicos({ especialidad, nombre, disponible });

    res.status(200).json({
      success: true,
      message: 'Listado de profesionales consultado correctamente',
      data
    });
  } catch (error) {
    next(error);
  }
}

function obtenerDetalleMedico(req, res, next) {
  try {
    const { id } = req.params;
    const data = consultaService.obtenerMedicoPorId(id);

    res.status(200).json({
      success: true,
      message: 'Información del profesional consultada correctamente',
      data
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarMedicos,
  obtenerDetalleMedico
};

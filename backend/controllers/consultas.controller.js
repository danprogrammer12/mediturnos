const consultaService = require('../services/consulta.service');

function listarConsultas(req, res, next) {
  try {
    const { medicoId, pacienteId, fecha } = req.query;
    const data = consultaService.obtenerConsultas({ medicoId, pacienteId, fecha });

    res.status(200).json({
      success: true,
      message: 'Registros de consultas médicas consultados correctamente',
      data
    });
  } catch (error) {
    next(error);
  }
}

function obtenerDetalleConsulta(req, res, next) {
  try {
    const { id } = req.params;
    const data = consultaService.obtenerConsultaPorId(id);

    res.status(200).json({
      success: true,
      message: 'Detalle de la consulta médica obtenido correctamente',
      data
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarConsultas,
  obtenerDetalleConsulta
};

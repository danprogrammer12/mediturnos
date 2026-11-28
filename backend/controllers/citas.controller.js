const consultaService = require('../services/consulta.service');

function listarCitas(req, res, next) {
  try {
    const { estado, medicoId, fecha } = req.query;
    const data = consultaService.obtenerCitas({ estado, medicoId, fecha });

    res.status(200).json({
      success: true,
      message: 'Citas médicas consultadas correctamente',
      data
    });
  } catch (error) {
    next(error);
  }
}

function obtenerDetalleCita(req, res, next) {
  try {
    const { id } = req.params;
    const data = consultaService.obtenerCitaPorId(id);

    res.status(200).json({
      success: true,
      message: 'Detalle de la cita consultado correctamente',
      data
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarCitas,
  obtenerDetalleCita
};

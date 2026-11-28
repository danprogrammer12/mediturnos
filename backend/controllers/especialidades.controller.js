const consultaService = require('../services/consulta.service');

function listarEspecialidades(req, res, next) {
  try {
    const data = consultaService.obtenerEspecialidades();
    res.status(200).json({
      success: true,
      message: 'Especialidades médicas consultadas correctamente',
      data
    });
  } catch (error) {
    next(error);
  }
}

function obtenerDetalleEspecialidad(req, res, next) {
  try {
    const { id } = req.params;
    const data = consultaService.obtenerEspecialidadPorId(id);
    res.status(200).json({
      success: true,
      message: 'Detalle de especialidad consultado correctamente',
      data
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarEspecialidades,
  obtenerDetalleEspecialidad
};

/**
 * Clase de error personalizada para la API REST MediTurnos
 */
class ApiError extends Error {
  constructor(statusCode, message, errorCode = 'API_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }
}

/**
 * Middleware para rutas inexistentes (404)
 */
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `No se encontró la ruta solicitada: ${req.method} ${req.originalUrl}`,
    error: 'NOT_FOUND'
  });
}

/**
 * Middleware global de manejo de errores
 */
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const errorCode = err.errorCode || (statusCode === 404 ? 'NOT_FOUND' : statusCode === 400 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR');
  const message = err.message || 'Ocurrió un error interno en el servidor';

  if (statusCode === 500) {
    console.error('[ERROR 500]:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: errorCode
  });
}

module.exports = {
  ApiError,
  notFoundHandler,
  errorHandler
};

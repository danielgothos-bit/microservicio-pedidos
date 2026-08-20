const ApiError = require('../utils/ApiError');

/**
 * Middleware central de manejo de errores.
 * Traduce cualquier error lanzado en controladores/servicios a una
 * respuesta HTTP consistente con el código de estado correcto.
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: err.message,
      detalles: err.detalles || undefined,
    });
  }

  // Errores no controlados -> 500
  console.error('[ERROR NO CONTROLADO]', err);
  return res.status(500).json({
    error: 'Error interno del servidor',
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = { errorHandler, notFoundHandler };

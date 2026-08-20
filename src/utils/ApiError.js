/**
 * Error controlado con código de estado HTTP asociado.
 * Permite que los controladores lancen errores de negocio y que el
 * middleware central de errores los traduzca al código HTTP correcto.
 */
class ApiError extends Error {
  constructor(statusCode, message, detalles = null) {
    super(message);
    this.statusCode = statusCode;
    this.detalles = detalles;
    this.name = 'ApiError';
  }
}

module.exports = ApiError;

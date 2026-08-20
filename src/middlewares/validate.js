const ApiError = require('../utils/ApiError');

/**
 * Valida el cuerpo de la petición para la creación de un pedido.
 * Reglas mínimas de negocio:
 *  - usuario_id es obligatorio y debe ser un entero positivo.
 *  - items es un arreglo obligatorio con al menos un elemento.
 *  - cada item debe tener producto_id (entero positivo), cantidad
 *    (entero positivo) y precio_unitario (número positivo).
 */
function validarCrearPedido(req, res, next) {
  const errores = [];
  const { usuario_id, items } = req.body || {};

  if (usuario_id === undefined || usuario_id === null) {
    errores.push('usuario_id es obligatorio');
  } else if (!Number.isInteger(usuario_id) || usuario_id <= 0) {
    errores.push('usuario_id debe ser un número entero positivo');
  }

  if (items === undefined || items === null) {
    errores.push('items es obligatorio');
  } else if (!Array.isArray(items)) {
    errores.push('items debe ser un arreglo');
  } else if (items.length === 0) {
    errores.push('items debe contener al menos un elemento');
  } else {
    items.forEach((item, index) => {
      if (typeof item !== 'object' || item === null) {
        errores.push(`items[${index}] debe ser un objeto`);
        return;
      }
      const { producto_id, cantidad, precio_unitario } = item;

      if (producto_id === undefined || !Number.isInteger(producto_id) || producto_id <= 0) {
        errores.push(`items[${index}].producto_id debe ser un número entero positivo`);
      }
      if (cantidad === undefined || !Number.isInteger(cantidad) || cantidad <= 0) {
        errores.push(`items[${index}].cantidad debe ser un número entero positivo`);
      }
      if (
        precio_unitario === undefined ||
        typeof precio_unitario !== 'number' ||
        Number.isNaN(precio_unitario) ||
        precio_unitario <= 0
      ) {
        errores.push(`items[${index}].precio_unitario debe ser un número positivo`);
      }
    });
  }

  if (errores.length > 0) {
    return next(new ApiError(400, 'Error de validación en el cuerpo de la petición', errores));
  }

  next();
}

/**
 * Valida el cuerpo de la petición para el cambio de estado de un pedido.
 */
function validarActualizarEstado(req, res, next) {
  const { estado } = req.body || {};

  if (estado === undefined || estado === null || typeof estado !== 'string' || estado.trim() === '') {
    return next(new ApiError(400, 'El campo "estado" es obligatorio y debe ser una cadena de texto'));
  }

  next();
}

/**
 * Valida que el parámetro :id de la ruta sea un entero positivo.
 */
function validarIdParam(req, res, next) {
  const { id } = req.params;
  if (!/^\d+$/.test(id)) {
    return next(new ApiError(400, `El id '${id}' no es válido, debe ser un número entero positivo`));
  }
  next();
}

/**
 * Valida el query param usuario_id opcional en GET /pedidos.
 */
function validarUsuarioIdQuery(req, res, next) {
  const { usuario_id } = req.query;
  if (usuario_id !== undefined && !/^\d+$/.test(usuario_id)) {
    return next(new ApiError(400, 'El query param usuario_id debe ser un número entero positivo'));
  }
  next();
}

module.exports = {
  validarCrearPedido,
  validarActualizarEstado,
  validarIdParam,
  validarUsuarioIdQuery,
};

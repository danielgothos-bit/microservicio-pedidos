const pedidoModel = require('../models/pedido.model');
const ApiError = require('../utils/ApiError');
const { ESTADOS_VALIDOS } = require('../config/db');

/**
 * Capa de lógica de negocio (Business Logic Layer).
 * Aquí viven las reglas de negocio: cálculo del total, validación de
 * transiciones de estado, etc. No conoce detalles de Express ni de SQL.
 */

const TRANSICIONES_VALIDAS = {
  pendiente: ['confirmado', 'cancelado'],
  confirmado: ['enviado', 'cancelado'],
  enviado: ['entregado'],
  entregado: [],
  cancelado: [],
};

function calcularTotal(items) {
  return Number(
    items
      .reduce((acc, item) => acc + item.cantidad * item.precio_unitario, 0)
      .toFixed(2)
  );
}

function crearPedido(payload) {
  const { usuario_id, items } = payload;
  const total = calcularTotal(items);

  const pedido = pedidoModel.crearPedido({
    usuario_id,
    items,
    total,
    estado: 'pendiente',
  });

  return pedido;
}

function obtenerPedidoPorId(id) {
  const pedido = pedidoModel.obtenerPedidoPorId(id);
  if (!pedido) {
    throw new ApiError(404, `No se encontró el pedido con id ${id}`);
  }
  return pedido;
}

function listarPedidos(usuario_id) {
  if (usuario_id !== undefined) {
    return pedidoModel.listarPedidosPorUsuario(usuario_id);
  }
  return pedidoModel.listarTodosLosPedidos();
}

function actualizarEstadoPedido(id, nuevoEstado) {
  const pedidoActual = pedidoModel.obtenerPedidoPorId(id);
  if (!pedidoActual) {
    throw new ApiError(404, `No se encontró el pedido con id ${id}`);
  }

  if (!ESTADOS_VALIDOS.includes(nuevoEstado)) {
    throw new ApiError(
      400,
      `Estado inválido: '${nuevoEstado}'. Estados permitidos: ${ESTADOS_VALIDOS.join(', ')}`
    );
  }

  const estadoActual = pedidoActual.estado;

  if (estadoActual === nuevoEstado) {
    throw new ApiError(
      409,
      `El pedido ya se encuentra en estado '${estadoActual}'`
    );
  }

  const transicionesPermitidas = TRANSICIONES_VALIDAS[estadoActual] || [];
  if (!transicionesPermitidas.includes(nuevoEstado)) {
    throw new ApiError(
      409,
      `No se puede pasar de '${estadoActual}' a '${nuevoEstado}'. ` +
        `Transiciones válidas desde '${estadoActual}': ${
          transicionesPermitidas.length ? transicionesPermitidas.join(', ') : 'ninguna (estado final)'
        }`
    );
  }

  return pedidoModel.actualizarEstadoPedido(id, nuevoEstado);
}

module.exports = {
  crearPedido,
  obtenerPedidoPorId,
  listarPedidos,
  actualizarEstadoPedido,
  calcularTotal,
};

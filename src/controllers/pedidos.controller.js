const pedidosService = require('../services/pedidos.service');

/**
 * Capa de API / Controladores.
 * Traduce peticiones HTTP en llamadas a la capa de negocio y formatea
 * las respuestas. No contiene lógica de negocio ni SQL.
 */

function crearPedido(req, res, next) {
  try {
    const { usuario_id, items } = req.body;
    const pedido = pedidosService.crearPedido({ usuario_id, items });
    res.status(201).json(pedido);
  } catch (err) {
    next(err);
  }
}

function obtenerPedido(req, res, next) {
  try {
    const id = Number(req.params.id);
    const pedido = pedidosService.obtenerPedidoPorId(id);
    res.status(200).json(pedido);
  } catch (err) {
    next(err);
  }
}

function listarPedidos(req, res, next) {
  try {
    const usuario_id = req.query.usuario_id !== undefined ? Number(req.query.usuario_id) : undefined;
    const pedidos = pedidosService.listarPedidos(usuario_id);
    res.status(200).json(pedidos);
  } catch (err) {
    next(err);
  }
}

function actualizarEstadoPedido(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { estado } = req.body;
    const pedido = pedidosService.actualizarEstadoPedido(id, estado);
    res.status(200).json(pedido);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  crearPedido,
  obtenerPedido,
  listarPedidos,
  actualizarEstadoPedido,
};

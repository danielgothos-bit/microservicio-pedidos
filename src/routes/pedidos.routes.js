const { Router } = require('express');
const controller = require('../controllers/pedidos.controller');
const {
  validarCrearPedido,
  validarActualizarEstado,
  validarIdParam,
  validarUsuarioIdQuery,
} = require('../middlewares/validate');

const router = Router();

// POST /pedidos -> crea un nuevo pedido
router.post('/', validarCrearPedido, controller.crearPedido);

// GET /pedidos?usuario_id=X -> lista pedidos (todos o filtrados por usuario)
router.get('/', validarUsuarioIdQuery, controller.listarPedidos);

// GET /pedidos/:id -> obtiene un pedido por id
router.get('/:id', validarIdParam, controller.obtenerPedido);

// PATCH /pedidos/:id/estado -> actualiza el estado de un pedido
router.patch('/:id/estado', validarIdParam, validarActualizarEstado, controller.actualizarEstadoPedido);

module.exports = router;

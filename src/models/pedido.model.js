const { db } = require('../config/db');

/**
 * Capa de acceso a datos (Data Access Layer) del microservicio de Pedidos.
 * Encapsula todas las sentencias SQL. Ninguna otra capa debe hablar
 * directamente con la base de datos.
 */

function crearPedido({ usuario_id, items, total, estado }) {
  const insertPedido = db.prepare(`
    INSERT INTO pedidos (usuario_id, estado, total)
    VALUES (@usuario_id, @estado, @total)
  `);

  const insertItem = db.prepare(`
    INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario)
    VALUES (@pedido_id, @producto_id, @cantidad, @precio_unitario)
  `);

  // node:sqlite no ofrece un helper de transacciones como better-sqlite3,
  // así que se maneja manualmente con BEGIN/COMMIT/ROLLBACK.
  db.exec('BEGIN');
  try {
    const info = insertPedido.run({
      usuario_id,
      estado,
      total,
    });
    const pedidoId = info.lastInsertRowid;

    for (const item of items) {
      insertItem.run({
        pedido_id: pedidoId,
        producto_id: item.producto_id,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
      });
    }

    db.exec('COMMIT');
    return obtenerPedidoPorId(pedidoId);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function obtenerPedidoPorId(id) {
  const pedido = db
    .prepare('SELECT * FROM pedidos WHERE id = ?')
    .get(id);

  if (!pedido) return null;

  const items = db
    .prepare('SELECT producto_id, cantidad, precio_unitario FROM pedido_items WHERE pedido_id = ?')
    .all(id);

  return { ...pedido, items };
}

function listarPedidosPorUsuario(usuario_id) {
  const pedidos = db
    .prepare('SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY id DESC')
    .all(usuario_id);

  return pedidos.map((pedido) => {
    const items = db
      .prepare('SELECT producto_id, cantidad, precio_unitario FROM pedido_items WHERE pedido_id = ?')
      .all(pedido.id);
    return { ...pedido, items };
  });
}

function listarTodosLosPedidos() {
  const pedidos = db.prepare('SELECT * FROM pedidos ORDER BY id DESC').all();
  return pedidos.map((pedido) => {
    const items = db
      .prepare('SELECT producto_id, cantidad, precio_unitario FROM pedido_items WHERE pedido_id = ?')
      .all(pedido.id);
    return { ...pedido, items };
  });
}

function actualizarEstadoPedido(id, nuevoEstado) {
  const info = db
    .prepare('UPDATE pedidos SET estado = ? WHERE id = ?')
    .run(nuevoEstado, id);

  if (info.changes === 0) return null;
  return obtenerPedidoPorId(id);
}

function existePedido(id) {
  const row = db.prepare('SELECT 1 FROM pedidos WHERE id = ?').get(id);
  return Boolean(row);
}

module.exports = {
  crearPedido,
  obtenerPedidoPorId,
  listarPedidosPorUsuario,
  listarTodosLosPedidos,
  actualizarEstadoPedido,
  existePedido,
};

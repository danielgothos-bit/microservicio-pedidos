const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const pedidosRoutes = require('./routes/pedidos.routes');
const healthRoutes = require('./routes/health.routes');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.status(200).json({
    servicio: 'Microservicio de Pedidos (Orders)',
    version: '1.0.0',
    endpoints: [
      'POST /pedidos',
      'GET /pedidos/:id',
      'GET /pedidos?usuario_id=X',
      'PATCH /pedidos/:id/estado',
      'GET /health',
    ],
  });
});

app.use('/health', healthRoutes);
app.use('/pedidos', pedidosRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

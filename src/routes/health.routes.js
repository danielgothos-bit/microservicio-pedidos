const { Router } = require('express');

const router = Router();

// GET /health -> endpoint de verificación de disponibilidad (útil para Render)
router.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', servicio: 'microservicio-pedidos' });
});

module.exports = router;

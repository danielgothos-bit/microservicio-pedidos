require('dotenv').config();

const app = require('./src/app');
const { initSchema } = require('./src/config/db');

const PORT = process.env.PORT || 3000;

// Crea las tablas si no existen antes de levantar el servidor
initSchema();

app.listen(PORT, () => {
  console.log(`Microservicio de Pedidos escuchando en el puerto ${PORT}`);
});

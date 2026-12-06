const express = require('express');
const predictionRoutes = require('./routes/prediction.routes');

const app = express();
// Registrar cada petición en la terminal: método, ruta, código y tiempo
app.use((req, res, next) => {
  const inicio = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - inicio} ms)`);
  });
  next();
});

app.use(express.json());

app.use('/', predictionRoutes);

// JSON mal formado en el body → 400 en vez de la página de error por defecto
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El body no es un JSON válido' });
  }
  next(err);
});

module.exports = app;

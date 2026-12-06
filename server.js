require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');
const predictionService = require('./src/services/prediction.service');

const PORT = process.env.PORT || 3002;

// El servidor arranca enseguida: mientras el modelo se carga, /ready devuelve 503
app.listen(PORT, () => {
  console.log(`prediction-service escuchando en http://localhost:${PORT}`);
});

connectDB().catch((error) => {
  console.error('Error al conectar con MongoDB:', error.message);
});

predictionService.initModel().catch((error) => {
  console.error('Error al cargar el modelo ONNX:', error);
});

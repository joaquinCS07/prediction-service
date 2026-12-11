const mongoose = require('mongoose');

const RETRY_MS = 5000;

// Conectar a MongoDB con la URI de las variables de entorno.
// Si MongoDB todavía no está disponible, se reintenta cada 5 segundos.
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/prediction';

  while (true) {
    try {
      await mongoose.connect(uri);
      console.log('Conectado a MongoDB:', uri);
      return;
    } catch (error) {
      console.error(`No se puede conectar a MongoDB (${error.message}). Reintentando en ${RETRY_MS / 1000} s...`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
    }
  }
}

module.exports = connectDB;

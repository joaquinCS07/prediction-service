const mongoose = require('mongoose');

// Conectar a MongoDB con la URI de las variables de entorno
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/prediction_db';
  await mongoose.connect(uri);
  console.log('Conectado a MongoDB:', uri);
}

module.exports = connectDB;

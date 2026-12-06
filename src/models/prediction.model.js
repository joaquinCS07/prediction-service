const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Una predicción realizada por el servicio
const PredictionSchema = new Schema({
  features: { type: [Number], required: true }, // valores sin normalizar, en el orden acordado
  prediction: { type: Number, required: true },
  latencyMs: { type: Number },
  modelVersion: { type: String },
  dataId: { type: String },        // referencia al documento en prepared_samples
  source: { type: String },        // normalmente "orchestrator"
  correlationId: { type: String }, // para trazar la petición entre servicios
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Prediction', PredictionSchema, 'predictions');

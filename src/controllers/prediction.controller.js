const predictionService = require('../services/prediction.service');

// GET /health: el servicio está levantado
function health(req, res) {
  res.json({ status: 'ok', service: 'prediction-service' });
}

// GET /ready: el modelo está cargado y puede predecir
function ready(req, res) {
  const modelVersion = predictionService.getModelVersion();

  if (predictionService.isReady()) {
    return res.json({ ready: true, modelVersion });
  }
  res.status(503).json({ ready: false, modelVersion, message: 'Model is not ready' });
}

// GET /features: nombres de las features de entrada
function getFeatures(req, res) {
  res.json({ features: predictionService.getFeatures() });
}

// POST /predictions: hacer una predicción y guardarla
async function predict(req, res) {
  const { features, meta } = req.body || {};

  try {
    const resultado = await predictionService.predict(features, meta);

    console.log(
      `[prediction] id=${resultado.predictionId} correlationId=${meta?.correlationId ?? '-'} ` +
        `prediction=${resultado.prediction} latencyMs=${resultado.latencyMs}`
    );
    res.status(201).json(resultado);
  } catch (error) {
    const status = error.status || 500;
    if (status === 500) console.error(error);

    res.status(status).json({
      error: status === 500 ? 'Error al ejecutar la predicción o guardarla' : error.message,
    });
  }
}

module.exports = {
  health,
  ready,
  getFeatures,
  predict,
};

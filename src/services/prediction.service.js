const ort = require('onnxruntime-node');
const fs = require('fs');
const path = require('path');
const Prediction = require('../models/prediction.model');

// Rutas de los archivos del modelo (carpeta "modelo" en la raíz del proyecto)
const modelPath = path.join(__dirname, '../../modelo/modelo.onnx');
const normPath = path.join(__dirname, '../../modelo/normalizacion.json');

const MODEL_VERSION = process.env.MODEL_VERSION || 'v1.0';

// Parámetros de normalización usados en el entrenamiento (StandardScaler)
const norm = JSON.parse(fs.readFileSync(normPath, 'utf8'));
const FEATURE_COUNT = norm.features.length;

let session = null; // sesión de ONNX Runtime (null mientras se carga o si falla)

// Cargar el modelo ONNX
async function initModel() {
  session = await ort.InferenceSession.create(modelPath);
  console.log('Modelo ONNX cargado. Entrada:', session.inputNames, 'Salida:', session.outputNames);
}

// El servicio está listo cuando la sesión de ONNX Runtime existe
function isReady() {
  return session !== null;
}

function getModelVersion() {
  return MODEL_VERSION;
}

// Nombres de las features, en el orden que espera el modelo
function getFeatures() {
  return norm.features;
}

// Crear un error con código HTTP para que el controlador lo devuelva
function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Validar el cuerpo de la petición
function validar(features, meta) {
  if (!Array.isArray(features)) {
    throw httpError(400, 'features debe ser un array');
  }
  if (features.length !== FEATURE_COUNT) {
    throw httpError(400, `features debe tener ${FEATURE_COUNT} valores (recibidos ${features.length})`);
  }
  if (!features.every((v) => typeof v === 'number' && Number.isFinite(v))) {
    throw httpError(400, 'features solo puede contener números finitos (sin NaN ni Infinity)');
  }
  if (meta !== undefined && (meta === null || typeof meta !== 'object' || Array.isArray(meta))) {
    throw httpError(400, 'meta debe ser un objeto');
  }
  if (meta && meta.featureCount !== undefined && meta.featureCount !== FEATURE_COUNT) {
    throw httpError(400, `meta.featureCount debe ser ${FEATURE_COUNT}`);
  }
}

// Normalizar igual que en el entrenamiento: (x - media) / escala
function normalizar(features) {
  return features.map((x, i) => (x - norm.mean[i]) / norm.scale[i]);
}

// Validar, normalizar, inferir, guardar en MongoDB y devolver el resultado
async function predict(features, meta = {}) {
  // 1. Validar
  validar(features, meta);

  if (!isReady()) {
    throw httpError(503, 'Model is not ready');
  }

  const inicio = performance.now();

  // 2. Normalizar  3. Construir tensor [1, 7]
  const entrada = new ort.Tensor('float32', Float32Array.from(normalizar(features)), [1, FEATURE_COUNT]);

  // 4. Inferencia con ONNX Runtime
  const salida = await session.run({ [session.inputNames[0]]: entrada });
  const prediction = Number(salida[session.outputNames[0]].data[0]);

  const latencyMs = Number((performance.now() - inicio).toFixed(2));

  // 5. Guardar en MongoDB
  const doc = await Prediction.create({
    features,
    prediction,
    latencyMs,
    modelVersion: MODEL_VERSION,
    dataId: meta.dataId,
    source: meta.source,
    correlationId: meta.correlationId,
  });

  // 6. Devolver la predicción y sus metadatos
  return {
    predictionId: doc._id.toString(),
    prediction,
    timestamp: doc.timestamp.toISOString(),
    latencyMs,
  };
}

module.exports = {
  initModel,
  isReady,
  getModelVersion,
  getFeatures,
  predict,
};

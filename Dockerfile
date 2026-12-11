FROM node:22-bookworm-slim

WORKDIR /app

COPY package*.json ./

# Solo usamos la CPU: no descargar los binarios extra de GPU (CUDA) de onnxruntime-node
ENV ONNXRUNTIME_NODE_INSTALL=skip

RUN npm ci --omit=dev

COPY . .

EXPOSE 3002

CMD ["node", "server.js"]

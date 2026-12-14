# Pré-compilação do frontend DENTRO do Docker: o "vite build" escreve o public/ no public-volume
FROM node:24

WORKDIR /app

COPY package*.json ./
RUN npm install --no-audit --no-fund

COPY vite.config.js tsconfig.json ./
COPY resources ./resources

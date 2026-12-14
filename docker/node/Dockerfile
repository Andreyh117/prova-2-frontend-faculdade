# Imagem única dos processos Node: cada container escolhe o seu entrypoint pelo "command:" do compose
# (_web.js, _websocket.js, _worker.js --queue=..., _command.js, _mcp.js)
FROM node:24

WORKDIR /app

# nc: usado no teste de rede da banca (de dentro do nodeweb, nc -zv postgres_host 5432 conecta)
RUN apt-get update && apt-get install -y --no-install-recommends netcat-openbsd && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY . .

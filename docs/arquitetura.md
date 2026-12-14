# Arquitetura

Tudo abaixo existe no `docker-compose.yml` (mesmos nomes de container). Portas publicadas no host: **Nginx 8080**, **MCP 3003**, **Grafana 3002**, **painel do RabbitMQ 15672** e **Vite HMR 5173** (desenvolvimento).

## Entrypoints, redes e containers

```mermaid
flowchart LR
    browser([Navegador])
    ia([IA / harness MCP])

    subgraph edge["edge-network (fronteira)"]
        nginx["nginx-container<br/>:8080 → 80<br/>lê public-volume"]
        hmr["nodevitehmr-container<br/>:5173 (dev)"]
        grafana["grafana-container<br/>:3002"]
    end

    subgraph bridge["nas DUAS redes (ponte)"]
        web["nodeweb-container<br/>_web.js · Controller"]
        ws["nodewebsocket-container<br/>_websocket.js · Event"]
        mcp["nodemcp-container<br/>_mcp.js · Tool<br/>:3003"]
    end

    subgraph data["data-network (dados)"]
        wsave["nodeworkersavemessage-container<br/>_worker.js --queue=save-message · Job"]
        welastic["nodeworkersyncelastic-container<br/>_worker.js --queue=sync-elastic · Job"]
        cmd["nodecommand-container (efêmero)<br/>_command.js · Command"]
        pg[("postgres-container")]
        rabbit[("rabbitmq-container<br/>painel :15672")]
        es[("elasticsearch-container")]
        redis[("redis-container")]
        prom["prometheus-container"]
    end

    vite["nodevitecompiler-container<br/>vite build (sem rede)"]
    vol[("public-volume")]

    browser -->|":8080"| nginx
    browser -->|":3002"| grafana
    ia -->|":3003 /mcp"| mcp
    vite -->|escreve| vol
    vol -->|lê :ro| nginx
    nginx -->|"/api/ (sem prefixo)"| web
    nginx -->|/socket.io/| ws
    web --> pg & redis & es & rabbit
    ws --> rabbit & pg & redis
    mcp --> pg & es
    wsave --> pg
    welastic --> es & pg
    rabbit --> wsave & welastic
    cmd --> pg & rabbit
    prom -->|pull /metrics| web
    grafana --> prom
```

| Container | edge-network | data-network | Porta publicada |
| --- | --- | --- | --- |
| nginx-container (lê o public-volume) | sim | não | 8080 |
| nodevitecompiler-container (escreve o public-volume) | não | não | não |
| nodevitehmr-container (Vite HMR, desenvolvimento) | sim | não | 5173 |
| nodeweb-container, nodewebsocket-container | sim | sim (ponte) | não |
| nodemcp-container | sim | sim (ponte) | 3003 |
| nodeworkersavemessage-container, nodeworkersyncelastic-container, nodecommand-container | não | sim | não |
| postgres-container, elasticsearch-container, redis-container | não | sim | não |
| rabbitmq-container | não | sim | só o painel 15672 |
| prometheus-container | não | sim | não |
| grafana-container | sim | sim | 3002 |

## Caminho de uma mensagem do chat

```mermaid
sequenceDiagram
    participant A as Navegador A
    participant B as Navegador B
    participant N as nginx-container
    participant W as nodewebsocket-container (Event chat:message)
    participant X as RabbitMQ: exchange "notifications" (fanout)
    participant F as fila dinâmica do websocket
    participant Q as RabbitMQ: fila save-message
    participant S as nodeworkersavemessage-container (SaveMessageJob)
    participant P as postgres-container

    A->>N: socket.emit("chat:message", {roomId, text}) + cookie auth_token
    N->>W: /socket.io/ (túnel)
    W->>X: notify("chat:message", ...)
    X->>F: cópia para a fila dinâmica de cada servidor websocket
    F->>W: entrega
    W->>A: io.to(room).emit("chat:message")
    W->>B: io.to(room).emit("chat:message")
    W->>Q: SaveMessageJob.dispatch("save-message", ...)
    Q->>S: consome
    S->>P: INSERT INTO messages
```

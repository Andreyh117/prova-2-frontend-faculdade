# Prova 2 · Frontend · UNIFAAT 2026.2

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | Andreyh Rodrigues de Souza | 6325231 | https://github.com/Andreyh117 | Arquitetura (Docker, redes, 5 entrypoints), API e frontend |
| 2 | Grazielli Monteiro | 6325165 | https://github.com/grazykkj | Telas React: login/cadastro, perfil, foto (upload com preview) e endereços |
| 3 | Fábio Panosian | 6325250 | https://github.com/fabiopanosian-droid | Cursos e matrícula N×N (API e telas), busca no Elasticsearch e cache Redis |
| 4 | Lucas José Campos da Rocha | 6325123 | https://github.com/crocodiles128 | Chat da sala (websocket e worker save-message), servidor MCP e painel do Grafana |

## Tema

Faculdade (a API do DW): alunos se cadastram, mantêm os seus endereços, se matriculam em cursos e conversam na sala de cada curso. Entidades: **usuário**, **endereço**, **curso** (e a **mensagem** do chat). Relação N×N: **usuário ↔ curso** (pivô `course_user`, a matrícula). Relação 1×N: **usuário → endereços**. Imagem: campo **`picture`** do **usuário** (a foto do perfil). A sala do chat é um **curso**, e só entra quem está matriculado nele.

## Como rodar (do zero)

```sh
git clone https://github.com/Andreyh117/prova-2-frontend-faculdade.git
cd prova-2-frontend-faculdade
cp .env.example .env
docker compose up -d --build
# espere ~40 s (o Elasticsearch demora para subir)
docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

Variáveis do `.env` que **precisam ser preenchidas**: nenhuma (o `.env.example` já vem com valores que funcionam localmente; troque `JWT_SECRET` e as senhas fora da sala de aula).

O `nodecommand-container` é **efêmero** (`profiles: [command]` no compose): não sobe com o `up`, só roda com `docker compose run --rm`.

## Endereços

| O que | URL |
| --- | --- |
| Aplicação (Nginx) | http://localhost:8080 |
| Grafana | http://localhost:3002 (usuário `admin`, senha `admin`) · painel **Faculdade - API** |
| Painel do RabbitMQ | http://localhost:15672 (usuário `faculdade`, senha `faculdade123`) |
| Servidor MCP | http://localhost:3003/mcp |
| Vite HMR (desenvolvimento) | http://localhost:5173 |

**Portas publicadas e justificativa**: Nginx (8080), MCP (3003), Grafana (3002) e o painel do RabbitMQ (15672) são as permitidas pelo enunciado. A **5173** é o **Vite em modo HMR** (seção 8.3: "dois modos, cada um no seu container"): é o servidor de desenvolvimento com recarga a quente, só para quem edita o frontend; ele repassa `/api` e `/socket.io` ao Nginx. A porta 5672 do RabbitMQ **não** é publicada.

## Usuário de teste

E-mail: `teste@exemplo.com` · Senha: `123456`

(Outros usuários do seed: `alice.souza@example.com`, `bruno.lima@example.com`, ... todos com a senha `senha123`. O `bruno.lima` e o `teste` estão matriculados em **Desenvolvimento Web**: abra o chat com os dois em duas abas/janelas anônimas.)

## Como provar cada servidor

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| Redes (fronteira e dados) | `docker network inspect prova-2-frontend-faculdade_edge-network` e `..._data-network` | lista de containers de cada rede (abaixo) |
| Banco escondido | `nc -zv localhost 5432` (e `9200`, `6379`) | recusa |
| Nginx não alcança o banco | `docker compose exec nginx-container nc -zv postgres_host 5432` | falha |
| nodeweb é a ponte | `docker compose exec nodeweb-container nc -zv postgres_host 5432` | conecta |
| Volume de estáticos | `docker compose down -v && docker compose up -d --build` | o site volta sozinho (rode de novo migrate/seed/reindex: os dados foram junto com o `-v`) |
| Fila e worker | `docker compose logs nodeworkersyncelastic-container` e `docker compose logs nodeworkersavemessage-container` | o `SyncElasticJob` e o `SaveMessageJob` rodando |
| Websocket | duas abas logadas (`teste` e `bruno.lima`) no Chat, sala **Desenvolvimento Web** | mensagem, lista de online e "digitando…" nas duas |
| Elasticsearch | tela **Busca** (digite `brnuo` ou `alise`: tolera erro) ou `curl` com o cookie | resultados |
| Cache Redis | `curl -i` na listagem duas vezes | `X-Cache: MISS` e depois `HIT` |
| MCP | `curl` do `tools/list` | as 3 Tools |
| Observabilidade | painel **Faculdade - API** do Grafana | gráficos com tráfego |

### Redes (`docker network inspect`)

```text
edge-network: grafana-container nginx-container nodemcp-container nodevitehmr-container nodeweb-container nodewebsocket-container
data-network: elasticsearch-container grafana-container nodemcp-container nodeweb-container nodewebsocket-container
              nodeworkersavemessage-container nodeworkersyncelastic-container postgres-container prometheus-container
              rabbitmq-container redis-container
```

O `nodevitecompiler-container` não está em rede nenhuma (`network_mode: none`): só escreve o `public-volume`. O `nodecommand-container`, quando roda, entra só na `data-network`.

```sh
docker network inspect prova-2-frontend-faculdade_edge-network --format '{{range .Containers}}{{.Name}} {{end}}'
docker network inspect prova-2-frontend-faculdade_data-network --format '{{range .Containers}}{{.Name}} {{end}}'
```

### Banco escondido e a ponte

```text
$ nc -zv localhost 9200
nc: connect to localhost (127.0.0.1) port 9200 (tcp) failed: Connection refused
$ nc -zv localhost 6379
nc: connect to localhost (127.0.0.1) port 6379 (tcp) failed: Connection refused
$ docker compose port postgres-container 5432
:0                                   # o Postgres não publica porta nenhuma

$ docker compose exec nginx-container nc -zv postgres_host 5432
nc: bad address 'postgres_host'      # o Nginx não está na data-network

$ docker compose exec nodeweb-container nc -zv postgres_host 5432
Connection to postgres_host (192.168.16.3) 5432 port [tcp/postgresql] succeeded!
```

`nc -zv localhost 5432` recusa numa máquina limpa (o container não publica a porta). Se a sua máquina tiver um PostgreSQL instalado fora do Docker, ele responde nessa porta, mas **não** é o do projeto: confira com `docker compose port postgres-container 5432`.

### Logs dos dois workers

```text
$ docker compose logs nodeworkersyncelastic-container
Worker iniciado. Fila: sync-elastic. Jobs conhecidos: SaveMessageJob, SyncElasticJob
SyncElasticJob: usuário 1 no Elasticsearch: created
SyncElasticJob: usuário 14 no Elasticsearch: created
SyncElasticJob: usuário 1 no Elasticsearch: updated

$ docker compose logs nodeworkersavemessage-container
Worker iniciado. Fila: save-message. Jobs conhecidos: SaveMessageJob, SyncElasticJob
SaveMessageJob: mensagem 4 da sala 3 gravada no Postgres
SaveMessageJob: mensagem 5 da sala 3 gravada no Postgres
```

Sem o `nodeworkersyncelastic-container` no ar, o índice não se atualiza: o `POST /users`, o `PUT /me`, o `DELETE /me` e o `reindex` só **despacham** o `SyncElasticJob`.

### Cache Redis

```sh
TOKEN=$(curl -s -X POST localhost:8080/api/login -d "email=teste@exemplo.com&password=123456" | sed 's/.*"token":"\([^"]*\)".*/\1/')
curl -si -H "Cookie: auth_token=$TOKEN" "localhost:8080/api/users?page=1" | grep X-Cache   # X-Cache: MISS
curl -si -H "Cookie: auth_token=$TOKEN" "localhost:8080/api/users?page=1" | grep X-Cache   # X-Cache: HIT
curl -si -H "Cookie: auth_token=$TOKEN" "localhost:8080/api/search/users?q=alise"          # busca no Elasticsearch
```

Cache-aside em `GET /users` e `GET /courses` (TTL de 60 s). Todo `POST`/`PUT`/`DELETE` que afeta a listagem apaga as chaves dela (`cache:users:*`, `cache:courses:*`), e a próxima leitura volta a ser `MISS`. A tela **Usuários** mostra o selo `HIT`/`MISS`.

### Websocket (duas abas)

| Aba 1 (`teste`) | Aba 2 (`bruno.lima`) |
| --- | --- |
| ![chat aba 1](docs/prints/chat-aba1.png) | ![chat aba 2](docs/prints/chat-aba2.png) |

"fulano está digitando…": ![digitando](docs/prints/chat-typing.png)

Quem não está matriculado no curso recebe `chat:error` ("Você não está matriculado neste curso"); sem o cookie, a conexão nem abre (`Token ausente`).

### MCP

```sh
curl -s http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Tools devolvidas: `buscar_usuarios`, `listar_cursos`, `ultimas_mensagens_da_sala`.

```sh
curl -s http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_usuarios","arguments":{"termo":"alise","limite":3}}}'
```

```json
{ "page": 1, "limit": 3, "total": 1, "next": null,
  "data": [ { "id": 2, "name": "Alice Souza", "email": "alice.souza@example.com", "picture": null, "...": "..." } ] }
```

**Pergunta feita à IA** (Claude Code conectado com `claude mcp add --transport http faculdade http://localhost:3003/mcp`):

> O que falaram no chat da sala de Desenvolvimento Web?

A IA chamou `listar_cursos` (para descobrir o id do curso, como a `description` da Tool pede) e depois `ultimas_mensagens_da_sala({"id_curso": 3})`, e respondeu com as mensagens da sala (autor, horário e texto).

### Observabilidade

Painel **Faculdade - API** (provisionado em `docker/grafana/provisioning/dashboards/faculdade.json`): requisições por segundo por rota, taxa de erro 4xx/5xx, taxa de acerto do cache, hits/misses e jobs despachados.

![grafana](docs/prints/grafana.png)

O `/metrics` não é alcançado pelo navegador: `curl -i localhost:8080/api/metrics` → **404**. Só o Prometheus coleta, direto em `nodeweb_host:3000` pela `data-network`.

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## Mapa do código

| Entrypoint | Container | Unidade | Pasta |
| --- | --- | --- | --- |
| `_web.js` | `nodeweb-container` | Controller (+ Middleware) | `app/Http/Controllers`, `app/Http/Middlewares` |
| `_websocket.js` | `nodewebsocket-container` | Event (`chat:join`, `chat:message`, `chat:typing`) | `app/Events/Chat` |
| `_worker.js --queue=x` | `nodeworkersavemessage-container`, `nodeworkersyncelastic-container` | Job (`SaveMessageJob`, `SyncElasticJob`) | `app/Jobs` |
| `_command.js` | `nodecommand-container` (efêmero) | Command (`migrate`, `seed`, `reindex`) | `app/Commands` |
| `_mcp.js` | `nodemcp-container` | Tool (`buscar_usuarios`, `listar_cursos`, `ultimas_mensagens_da_sala`) | `app/Tools` |

Fábricas em `utils/` (`createEvent`, `createJob`, `createTool`, `createCommand`) e loaders (`loadEvents`, `loadJobs`, `loadCommands`, `loadTools`): unidade nova = arquivo novo. A regra de negócio fica em `app/Services` e é compartilhada (ex.: `UserElasticService.search` atende o `SearchUserController` e a Tool `buscar_usuarios`; `UserElasticService.sync` é chamado só pelo `SyncElasticJob`).

API (o frontend chama por `/api/...`; o Nginx tira o prefixo):

| Rota | Token | Faz |
| --- | --- | --- |
| `POST /login` | não | confere a senha (`bcrypt.compare`) e devolve o JWT (24 h); o frontend grava no cookie `auth_token` |
| `POST /users` | não | cadastro, senha com `bcrypt` |
| `GET /users?page=&limit=` | sim | diretório paginado, com cache (`X-Cache`) |
| `GET /users/:id` | sim | um usuário |
| `GET /me`, `PUT /me`, `DELETE /me` | sim | o próprio perfil (o id vem só do token) |
| `POST /me/picture`, `GET /me/picture` | sim | envia (`multipart/form-data`, `jpg/jpeg/png/gif/webp`) e baixa a foto |
| `GET/POST /me/addresses`, `GET/PUT/DELETE /me/addresses/:id` | sim | CRUD dos endereços do usuário (1×N) |
| `GET/POST /courses`, `GET/PUT/DELETE /courses/:id` | sim | CRUD de cursos, listagem paginada com cache |
| `GET /me/courses`, `POST /me/courses` (array de ids), `DELETE /me/courses/:id` | sim | matrícula (N×N) |
| `GET /search/users?q=` | sim | busca no Elasticsearch (`multi_match` + `fuzziness`), paginada |
| `GET /metrics` | só a rede interna | métricas para o Prometheus |

Telas (cada uma é uma página do Vite em `resources/`): `/login` (V1), `/users` (V2), `/profile` (V3), `/picture` (V4), `/addresses` (V5), `/courses` (V6), `/enrollment` (V7), `/search` (V8), `/chat` (V9).

Checagem de tipos do frontend (sem erro):

```sh
docker compose run --rm nodevitecompiler-container npx tsc --noEmit
```

## O que não ficou pronto

Nada.

import { Command } from 'commander'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import app from './bootstrap/app.js'
import loadEvents from './utils/loadEvents.js'
import { parseCookies } from './utils/cookies.js'
import rabbit from './database/connections/rabbit.js'
import UserService from './app/Services/UserService.js'
import ChatRoomService from './app/Services/ChatRoomService.js'

/** Entrypoint do websocket: segura os túneis (Socket.IO) e distribui pelo RabbitMQ. Unidade = Event */
app()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()
    .name('websocket')
    .option('--exchange <exchange>', 'Exchange fanout que este servidor assina', 'notifications')
    .option('--port <port>', 'Porta do servidor websocket', '3001')
    .parse(process.argv)

const { exchange, port } = program.opts()

const events = await loadEvents(path.join(__dirname, 'app', 'Events'))

const httpServer = createServer()
const io = new Server(httpServer, { serveClient: false })

await rabbit.connect()

// O Event só enxerga "notify": publica no exchange; quem entrega é cada servidor, pela sua fila dinâmica
const notify = (event, payload) => rabbit.notify(exchange, event, payload)

// JWT no handshake, vindo do cookie auth_token: sem token válido, a conexão não abre
io.use(async (socket, next) => {
    try {
        const token = parseCookies(socket.handshake.headers.cookie).auth_token

        if (!token) {
            return next(new Error('Token ausente'))
        }

        const { id } = jwt.verify(token, process.env.JWT_SECRET)
        const user = await UserService.findById(id)

        if (!user) {
            return next(new Error('Usuário não encontrado'))
        }

        socket.data.userId = user.id
        socket.data.name = user.name
        return next()
    } catch (error) {
        return next(new Error(error.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido'))
    }
})

io.on('connection', (socket) => {
    for (const event of Object.values(events)) {
        socket.on(event.name, (payload) => {
            event.handle(payload, { socket, notify }).catch((error) => {
                console.error(`Erro no Event ${event.name}:`, error)
            })
        })
    }

    // Saiu: tira da lista de online da sala e avisa quem ficou
    socket.on('disconnect', () => {
        const roomId = socket.data.roomId

        if (!roomId) {
            return
        }

        ChatRoomService.leave(roomId, socket.id)
            .then((users) => notify('chat:online', { roomId, users }))
            .catch((error) => console.error('Erro ao sair da sala:', error))
    })
})

// Volta do exchange: a fila dinâmica DESTE servidor entrega a cópia aos SEUS clientes daquela sala
await rabbit.subscribe(exchange, (event, payload) => {
    io.to(ChatRoomService.roomName(payload.roomId)).emit(event, payload)
})

const shutdown = async () => {
    io.close()
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

httpServer.listen(Number(port), () => {
    console.log(`Websocket na porta ${port}. Exchange: ${exchange}. Events: ${Object.keys(events).join(', ')}`)
})

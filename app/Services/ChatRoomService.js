import redis from '../../database/connections/redis.js'

const ONLINE_TTL_SECONDS = 60 * 60 * 6

// Quem está online em cada sala fica num hash do Redis (socketId → nome):
// todas as réplicas do websocket enxergam e alteram a mesma lista, de forma atômica
const key = (roomId) => `chat:online:${roomId}`

export default {
    roomName(roomId) {
        return `room:${roomId}`
    },

    async join(roomId, socketId, name) {
        await redis.hashSet(key(roomId), socketId, name, ONLINE_TTL_SECONDS)
        return redis.hashValues(key(roomId))
    },

    async leave(roomId, socketId) {
        await redis.hashDelete(key(roomId), socketId)
        return redis.hashValues(key(roomId))
    }
}

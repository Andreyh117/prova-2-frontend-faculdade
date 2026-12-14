import { createEvent } from '../../../utils/event.js'
import CourseService from '../../Services/CourseService.js'
import ChatRoomService from '../../Services/ChatRoomService.js'

/**
 * chat:join: o usuário entra na sala de um curso. Só entra quem tem a relação N×N (matrícula),
 * conferida pelo Service com o userId do TOKEN. Todos da sala recebem a lista de quem está online.
 */
export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)

        if (!roomId) {
            return
        }

        const isEnrolled = await CourseService.isEnrolled(socket.data.userId, roomId)

        if (!isEnrolled) {
            socket.emit('chat:error', { roomId, error: 'Você não está matriculado neste curso' })
            return
        }

        const previousRoomId = socket.data.roomId

        if (previousRoomId) {
            socket.leave(ChatRoomService.roomName(previousRoomId))
            const previousOnline = await ChatRoomService.leave(previousRoomId, socket.id)
            await notify('chat:online', { roomId: previousRoomId, users: previousOnline })
        }

        socket.data.roomId = roomId
        socket.join(ChatRoomService.roomName(roomId))

        const users = await ChatRoomService.join(roomId, socket.id, socket.data.name)
        await notify('chat:online', { roomId, users })
    }
})

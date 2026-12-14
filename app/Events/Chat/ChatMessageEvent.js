import { createEvent } from '../../../utils/event.js'
import SaveMessageJob from '../../Jobs/SaveMessageJob.js'

const MAX_LENGTH = 1000

/**
 * chat:message: publica no exchange (todos da sala veem na hora) e despacha o SaveMessageJob.
 * Não grava no banco: quem grava é o worker da fila save-message. Quem fala vem do token, não do payload.
 */
export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const text = String(payload?.text ?? '').trim()

        if (!roomId || roomId !== socket.data.roomId || text === '' || text.length > MAX_LENGTH) {
            return
        }

        const message = {
            roomId,
            userId: socket.data.userId,
            name: socket.data.name,
            text,
            sentAt: Date.now()
        }

        await notify('chat:message', message)
        await SaveMessageJob.dispatch('save-message', message)
    }
})

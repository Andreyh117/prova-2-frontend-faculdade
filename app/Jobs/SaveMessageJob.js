import { createJob } from '../../utils/job.js'
import MessageService from '../Services/MessageService.js'

/**
 * Fila save-message. Despachado pelo Event chat:message: o websocket só distribui;
 * quem grava a mensagem no Postgres é o worker desta fila.
 */
export default createJob({
    name: 'SaveMessageJob',
    handle: async (payload) => {
        const message = await MessageService.save(payload)

        console.log(`SaveMessageJob: mensagem ${message.id} da sala ${payload.roomId} gravada no Postgres`)
    }
})

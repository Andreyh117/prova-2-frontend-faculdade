import rabbit from '../database/connections/rabbit.js'
import { jobsDispatched } from './metrics.js'

/**
 * Job: a unidade de execução do _worker.js. name identifica o Job na mensagem da fila;
 * handle(payload) faz o trabalho (o payload carrega só dados).
 * dispatch(queue, payload) é o que Controller, Event e Command usam para entregar o Job à fila.
 */
export function createJob({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Job precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error('Job precisa receber um handle(payload) válido.')
    }

    async function dispatch(queue, payload = {}) {
        if (!queue) {
            throw new Error('dispatch requer o parâmetro queue.')
        }

        // Fecha só a conexão que o próprio dispatch abriu: no websocket a conexão já está aberta (assina o exchange)
        const wasConnected = rabbit.isConnected()

        await rabbit.connect()

        try {
            const result = await rabbit.publish(queue, { job: name, payload })
            jobsDispatched.inc({ job_name: name })
            return result
        } finally {
            if (!wasConnected) {
                await rabbit.close()
            }
        }
    }

    return { name, handle, dispatch }
}

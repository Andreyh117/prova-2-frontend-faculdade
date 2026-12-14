import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import app from './bootstrap/app.js'
import loadJobs from './utils/loadJobs.js'
import rabbit from './database/connections/rabbit.js'
import { sleep } from './utils/sleep.js'

const MAX_ATTEMPTS = 10
const RETRY_DELAY_SECONDS = 5

/** Entrypoint do worker: consome UMA fila e roda os Jobs dela (unidade de execução = Job) */
app()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()
    .name('worker')
    .option('--queue <queue>', 'Nome da fila do RabbitMQ que este worker consome')
    .parse(process.argv)

const queue = program.opts().queue

if (!queue) {
    console.error('Informe a fila: node _worker.js --queue=<fila>')
    process.exit(1)
}

const jobs = await loadJobs(path.join(__dirname, 'app', 'Jobs'))

const shutdown = async () => {
    console.log('Encerrando worker...')
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

await rabbit.connect()

console.log(`Worker iniciado. Fila: ${queue}. Jobs conhecidos: ${Object.keys(jobs).join(', ')}`)

await rabbit.consume(queue, async (msg) => {
    const { job, payload } = JSON.parse(msg.content.toString())
    const handle = jobs[job]

    if (!handle) {
        console.error(`Job não encontrado: ${job}`)
        return
    }

    // Um serviço que ainda está subindo (ex.: Elasticsearch) não perde o Job: tenta de novo algumas vezes
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
        try {
            await handle(payload)
            return
        } catch (error) {
            console.error(`Erro no Job ${job} (tentativa ${attempt}/${MAX_ATTEMPTS}): ${error.message}`)
            await sleep(RETRY_DELAY_SECONDS)
        }
    }

    console.error(`Job ${job} descartado depois de ${MAX_ATTEMPTS} tentativas`)
})

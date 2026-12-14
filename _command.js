import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import app from './bootstrap/app.js'
import loadCommands from './utils/loadCommands.js'

/** Entrypoint do terminal: unidade de execução = Command (migrate, seed, reindex) */
app()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command().name('command').description('Commands da aplicação')

await loadCommands(path.join(__dirname, 'app', 'Commands'), program)

program.parse(process.argv)

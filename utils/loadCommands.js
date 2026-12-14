import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

/**
 * Lê app/Commands e registra cada Command no commander.
 * O _command.js não conhece nenhum Command: Command novo = arquivo novo na pasta.
 */
export default async function loadCommands(commandsPath, program) {
    const files = await fs.readdir(commandsPath)

    for (const file of files) {
        if (!file.endsWith('.js')) {
            continue
        }

        const commandModule = await import(pathToFileURL(path.join(commandsPath, file)).href)
        const definition = commandModule.default

        if (!definition || typeof definition.handle !== 'function') {
            continue
        }

        registerCommand(definition, program)
    }
}

function registerCommand(definition, program) {
    const command = program
        .command(definition.name)
        .description(definition.description ?? '')

    command.action(async (...args) => {
        try {
            await definition.handle(...args)
            process.exit(0)
        } catch (error) {
            console.error(error)
            process.exit(1)
        }
    })
}

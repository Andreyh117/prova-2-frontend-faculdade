/**
 * Command: a unidade de execução do entrypoint _command.js (o terminal).
 * name: o nome digitado (node _command.js migrate). handle(): faz o trabalho.
 */
export function createCommand({ name, description = '', handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Command precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error(`Command ${name} precisa receber um handle() válido.`)
    }

    return { name, description, handle }
}

import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postgres from '../../database/connections/postgres.js'
import { ensureMigrationsTable, getExecutedMigrations } from '../../utils/migrationUtils.js'
import { createCommand } from '../../utils/command.js'
import CONSTANTS from '../../bootstrap/config.js'

// Cria as tabelas de todas as entidades, inclusive a pivô course_user e a de mensagens do chat
export default createCommand({
    name: 'migrate',
    description: 'Executa as migrations pendentes',
    handle: async () => {
        await ensureMigrationsTable(postgres)

        const migrationsPath = path.resolve(CONSTANTS.DIR, 'database', 'migrations')
        const files = (await fs.readdir(migrationsPath)).filter((file) => file.endsWith('.js')).sort()
        const executed = (await getExecutedMigrations(postgres)).rows.map((row) => row.name)
        const pending = files.filter((file) => !executed.includes(file))

        if (pending.length === 0) {
            console.log('Nenhuma migration pendente.')
            await postgres.close()
            return
        }

        const result = await postgres.query('SELECT COALESCE(MAX(batch), 0) + 1 AS next_batch FROM migrations')
        const batch = result.rows[0].next_batch

        for (const file of pending) {
            const migration = await import(pathToFileURL(path.resolve(migrationsPath, file)).href)

            console.log(`Executando: ${file}`)
            await postgres.query('BEGIN')

            try {
                await migration.up(postgres)
                await postgres.query('INSERT INTO migrations (name, batch) VALUES ($1, $2)', [file, batch])
                await postgres.query('COMMIT')
                console.log(`Executada: ${file}`)
            } catch (error) {
                await postgres.query('ROLLBACK')
                await postgres.close()
                throw error
            }
        }

        console.log('Migrations finalizadas.')
        await postgres.close()
    }
})

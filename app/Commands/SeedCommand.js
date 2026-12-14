import postgres from '../../database/connections/postgres.js'
import seed from '../../database/seeds/initialSeed.js'
import { createCommand } from '../../utils/command.js'

// Dados de teste de TODAS as entidades (usuários, endereços, cursos, matrículas N×N e mensagens)
export default createCommand({
    name: 'seed',
    description: 'Popula o banco com dados de teste (usuário de login: teste@exemplo.com / 123456)',
    handle: async () => {
        await postgres.query('BEGIN')

        try {
            await seed(postgres)
            await postgres.query('COMMIT')
        } catch (error) {
            await postgres.query('ROLLBACK')
            await postgres.close()
            throw error
        }

        console.log('Seed concluída. Rode o reindex para levar os usuários ao Elasticsearch.')
        await postgres.close()
    }
})

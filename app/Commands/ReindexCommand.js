import UserService from '../Services/UserService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import rabbit from '../../database/connections/rabbit.js'
import sequelize from '../../database/connections/sequelize.js'
import { createCommand } from '../../utils/command.js'

// Lê os usuários do Postgres e despacha UM SyncElasticJob por registro: quem indexa é sempre o worker
export default createCommand({
    name: 'reindex',
    description: 'Despacha um SyncElasticJob por usuário (o worker sync-elastic popula o índice)',
    handle: async () => {
        const ids = await UserService.allIds()

        await rabbit.connect()

        for (const id of ids) {
            await SyncElasticJob.dispatch('sync-elastic', { id })
        }

        console.log(`${ids.length} SyncElasticJob despachados na fila sync-elastic.`)

        await rabbit.close()
        await sequelize.close()
    }
})

import { createJob } from '../../utils/job.js'
import UserElasticService from '../Services/UserElasticService.js'

/**
 * Fila sync-elastic. O ÚNICO que escreve no índice "users" do Elasticsearch.
 * Despachado ao criar, editar ou excluir usuário e pelo Command reindex. O payload carrega só o id.
 */
export default createJob({
    name: 'SyncElasticJob',
    handle: async (payload) => {
        const result = await UserElasticService.sync(payload.id)

        console.log(`SyncElasticJob: usuário ${payload.id} no Elasticsearch: ${result}`)
    }
})

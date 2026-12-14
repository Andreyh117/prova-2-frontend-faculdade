import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import SyncElasticJob from '../../../Jobs/SyncElasticJob.js'

// DELETE /me: exclui a própria conta; o SyncElasticJob tira o usuário do índice
export default async function DeleteMeController(request, response) {
    await UserService.remove(request.userId)

    await CacheService.forget('cache:users:')
    await SyncElasticJob.dispatch('sync-elastic', { id: request.userId })

    return response.status(204).end()
}

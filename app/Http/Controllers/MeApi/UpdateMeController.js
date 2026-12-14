import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import SyncElasticJob from '../../../Jobs/SyncElasticJob.js'

// PUT /me: edita o próprio perfil (nome e e-mail). Antes era PUT /users/:id; agora o cookie diz quem é
export default async function UpdateMeController(request, response) {
    const { name, email } = request.body ?? {}

    if (!name && !email) {
        return response.status(400).json({ error: 'Informe nome ou e-mail' })
    }

    const current = await UserService.findById(request.userId)
    const isEmailTaken = Boolean(email) && email !== current?.email && await UserService.emailExists(email)

    if (isEmailTaken) {
        return response.status(409).json({ error: 'E-mail já cadastrado' })
    }

    const user = await UserService.update(request.userId, { name, email })

    await CacheService.forget('cache:users:')
    await SyncElasticJob.dispatch('sync-elastic', { id: request.userId })

    return response.json(user)
}

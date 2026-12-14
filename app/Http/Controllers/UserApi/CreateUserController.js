import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import SyncElasticJob from '../../../Jobs/SyncElasticJob.js'

// POST /users (cadastro público, sem token): grava com bcrypt, invalida a listagem e despacha o SyncElasticJob
export default async function CreateUserController(request, response) {
    const { name, email, password } = request.body ?? {}

    if (!name || !email || !password) {
        return response.status(400).json({ error: 'Informe nome, e-mail e senha' })
    }

    if (String(password).length < 6) {
        return response.status(400).json({ error: 'A senha precisa ter ao menos 6 caracteres' })
    }

    if (await UserService.emailExists(email)) {
        return response.status(409).json({ error: 'E-mail já cadastrado' })
    }

    const user = await UserService.create({ name, email, password })

    await CacheService.forget('cache:users:')
    await SyncElasticJob.dispatch('sync-elastic', { id: user.id })

    return response.status(201).json(user)
}

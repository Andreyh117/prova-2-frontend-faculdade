import UserService from '../../../Services/UserService.js'

// GET /me: o próprio perfil; quem é vem SÓ do token (request.userId)
export default async function GetMeController(request, response) {
    const user = await UserService.findById(request.userId)

    if (!user) {
        return response.status(401).json({ error: 'Usuário do token não existe' })
    }

    return response.json(user)
}

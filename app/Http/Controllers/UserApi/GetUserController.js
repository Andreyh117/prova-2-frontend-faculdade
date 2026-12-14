import UserService from '../../../Services/UserService.js'

// GET /users/:id: um usuário do diretório (sem senha)
export default async function GetUserController(request, response) {
    const user = await UserService.findById(Number(request.params.id))

    if (!user) {
        return response.status(404).json({ error: 'Usuário não encontrado' })
    }

    return response.json(user)
}

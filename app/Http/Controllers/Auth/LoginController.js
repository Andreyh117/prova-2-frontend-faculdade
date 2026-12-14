import jwt from 'jsonwebtoken'
import UserService from '../../../Services/UserService.js'

const TOKEN_EXPIRES_IN_SECONDS = 60 * 60 * 24

// POST /login: confere e-mail e senha (bcrypt.compare) e devolve o JWT com expiração; o frontend grava no cookie auth_token
export default async function LoginController(request, response) {
    const { email, password } = request.body ?? {}

    if (!email || !password) {
        return response.status(400).json({ error: 'Informe e-mail e senha' })
    }

    const user = await UserService.authenticate(email, password)

    if (!user) {
        return response.status(401).json({ error: 'E-mail ou senha inválidos' })
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN_SECONDS })

    return response.json({ token, expiresIn: TOKEN_EXPIRES_IN_SECONDS })
}

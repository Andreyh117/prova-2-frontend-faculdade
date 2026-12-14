import jwt from 'jsonwebtoken'

/**
 * O ÚNICO middleware de autenticação: protege tudo, menos POST /login e POST /users.
 * Lê o JWT do cookie auth_token, distingue ausente, inválido e expirado (sempre 401) e põe o id em request.userId.
 */
export default function AuthMiddleware(request, response, next) {
    const token = request.cookies?.auth_token

    if (!token) {
        return response.status(401).json({ error: 'Token ausente' })
    }

    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET)
        request.userId = id
        return next()
    } catch (error) {
        const message = (error.name === 'TokenExpiredError') ? 'Token expirado' : 'Token inválido'
        return response.status(401).json({ error: message })
    }
}

// Qualquer erro não tratado vira 500 em JSON (o Express 5 encaminha os erros dos Controllers async para cá)
export default function ErrorHandlerMiddleware(error, request, response, next) {
    console.error(error)
    return response.status(500).json({ error: 'Erro interno do servidor' })
}

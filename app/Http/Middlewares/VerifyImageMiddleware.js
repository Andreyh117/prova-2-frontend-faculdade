import path from 'node:path'

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp']

// Valida o upload antes do Controller: um arquivo no campo "image" e extensão de imagem
export default function VerifyImageMiddleware(request, response, next) {
    const image = request.files?.image

    if (!image) {
        return response.status(400).json({ error: 'Envie a imagem no campo "image"' })
    }

    if (Array.isArray(image)) {
        return response.status(400).json({ error: 'Envie apenas uma imagem' })
    }

    const extension = path.extname(image.name).toLowerCase()

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
        return response.status(400).json({ error: `Extensão inválida. Permitidas: ${ALLOWED_EXTENSIONS.join(', ')}` })
    }

    return next()
}

import path from 'node:path'
import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import CONSTANTS from '../../../../bootstrap/config.js'

// POST /me/picture (multipart/form-data, campo "image"): grava em storage/users (volume) e salva o nome no usuário
export default async function UploadPictureController(request, response) {
    const image = request.files.image
    const extension = path.extname(image.name).toLowerCase()
    const fileName = `${request.userId}_${Date.now()}${extension}`

    await image.mv(path.join(CONSTANTS.DIR, 'storage', 'users', fileName))

    const user = await UserService.setPicture(request.userId, fileName)

    await CacheService.forget('cache:users:')

    return response.json(user)
}

import path from 'node:path'
import fs from 'node:fs'
import UserService from '../../../Services/UserService.js'
import CONSTANTS from '../../../../bootstrap/config.js'

// GET /me/picture: devolve o arquivo da imagem (a view baixa com Axios responseType "blob")
export default async function GetPictureController(request, response) {
    const user = await UserService.findById(request.userId)
    const fileName = user?.picture

    if (!fileName) {
        return response.status(404).json({ error: 'Sem foto' })
    }

    const filePath = path.join(CONSTANTS.DIR, 'storage', 'users', path.basename(fileName))

    if (!fs.existsSync(filePath)) {
        return response.status(404).json({ error: 'Arquivo da foto não encontrado' })
    }

    return response.sendFile(filePath)
}

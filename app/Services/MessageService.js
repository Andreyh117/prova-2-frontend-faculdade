import MessageModel from '../Models/MessageModel.js'
import UserModel from '../Models/UserModel.js'

/** Mensagens do chat. save() é chamado pelo SaveMessageJob; latest() pela Tool ultimas_mensagens_da_sala */
export default {
    async save({ roomId, userId, text, sentAt }) {
        return MessageModel.create({ id_course: roomId, id_user: userId, text, sent_at: new Date(sentAt) })
    },

    async latest(roomId, limit = 10) {
        const messages = await MessageModel.findAll({
            where: { id_course: roomId },
            include: [{ model: UserModel, as: 'user', attributes: ['name'] }],
            order: [['sent_at', 'DESC']],
            limit
        })

        return messages.map((message) => ({
            autor: message.user?.name ?? null,
            mensagem: message.text,
            horario: message.sent_at
        }))
    }
}

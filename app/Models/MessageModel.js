import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

// Mensagem do chat da sala (a sala é um curso); gravada só pelo SaveMessageJob
const MessageModel = sequelize.define(
    'MessageModel',
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        id_course: { type: DataTypes.INTEGER, allowNull: false },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        text: { type: DataTypes.TEXT, allowNull: false },
        sent_at: { type: DataTypes.DATE, allowNull: false }
    },
    {
        tableName: 'messages',
        timestamps: false
    }
)

export default MessageModel

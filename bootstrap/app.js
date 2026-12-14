import dotenv from 'dotenv'
import initRelations from '../database/relations.js'

// Inicializa variáveis de ambiente e os relacionamentos do Sequelize (usado por todos os entrypoints)
export default function app() {
    dotenv.config({ quiet: true })
    initRelations()
}

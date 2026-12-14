import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import MessageService from '../Services/MessageService.js'

export default createTool({
    name: 'ultimas_mensagens_da_sala',
    description:
        'Devolve as mensagens mais recentes do chat da sala de um curso (a sala é o curso), com autor, mensagem e horário, ' +
        'da mais nova para a mais antiga. ' +
        'Use quando perguntarem o que foi dito, falado ou conversado no chat de um curso (ex.: "o que falaram na sala de Desenvolvimento Web?"). ' +
        'Precisa do id do curso: se só souber o nome, chame antes listar_cursos para descobrir o id. ' +
        'NÃO lista cursos nem procura alunos. ' +
        'Argumento obrigatório "id_curso"; "limite" opcional (1 a 50, padrão 10).',
    input: {
        id_curso: z.number().int().min(1).describe('Id do curso cuja sala de chat será lida (veja listar_cursos).'),
        limite: z.number().int().min(1).max(50).default(10).describe('Quantas mensagens devolver (1 a 50). Padrão: 10.')
    },
    handle: async ({ id_curso, limite }) => MessageService.latest(id_curso, limite)
})

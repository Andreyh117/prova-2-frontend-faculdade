import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import UserElasticService from '../Services/UserElasticService.js'
import { parsePagination } from '../../utils/pagination.js'

export default createTool({
    name: 'buscar_usuarios',
    description:
        'Procura usuários (alunos) da faculdade por nome ou e-mail no Elasticsearch, tolerando erro de digitação. ' +
        'Use quando perguntarem se existe um aluno, pedirem para achar, buscar ou encontrar alguém pelo nome ou e-mail ' +
        '(ex.: "tem alguma Alice cadastrada?", "acha o e-mail do Bruno"). ' +
        'Retorna id, nome, e-mail e foto (nome do arquivo) de cada usuário encontrado, no formato paginado; lista vazia se ninguém bater. ' +
        'NÃO lista cursos (use listar_cursos) e NÃO lê mensagens do chat (use ultimas_mensagens_da_sala). Nunca devolve senha. ' +
        'Argumento obrigatório "termo": o nome ou e-mail procurado; "limite" opcional (1 a 50, padrão 10).',
    input: {
        termo: z.string().trim().min(1).describe('Nome ou e-mail (ou parte dele) do usuário procurado. Ex.: "alice".'),
        limite: z.number().int().min(1).max(50).default(10).describe('Quantos usuários devolver no máximo (1 a 50). Padrão: 10.')
    },
    handle: async ({ termo, limite }) => UserElasticService.search(termo, parsePagination({ page: 1, limit: limite }))
})

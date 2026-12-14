import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import CourseService from '../Services/CourseService.js'
import { parsePagination } from '../../utils/pagination.js'

export default createTool({
    name: 'listar_cursos',
    description:
        'Lista os cursos da faculdade (id, nome e professor), em ordem de id, no formato paginado. ' +
        'Use quando perguntarem quais cursos existem, quem é o professor de um curso ou qual o id de um curso ' +
        '(ex.: "quais cursos a faculdade tem?", "quem dá Banco de Dados?"). ' +
        'NÃO procura alunos (use buscar_usuarios) e NÃO mostra o chat (use ultimas_mensagens_da_sala). ' +
        'Argumentos opcionais "pagina" (padrão 1) e "limite" (1 a 50, padrão 10).',
    input: {
        pagina: z.number().int().min(1).default(1).describe('Número da página (começa em 1). Padrão: 1.'),
        limite: z.number().int().min(1).max(50).default(10).describe('Quantos cursos por página (1 a 50). Padrão: 10.')
    },
    handle: async ({ pagina, limite }) => CourseService.list(parsePagination({ page: pagina, limit: limite }))
})

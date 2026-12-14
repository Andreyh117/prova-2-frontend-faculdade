import UserElasticService from '../../../Services/UserElasticService.js'
import { parsePagination } from '../../../../utils/pagination.js'

// GET /search/users?q=: busca no Elasticsearch (multi_match + fuzziness), resposta paginada
export default async function SearchUserController(request, response) {
    const q = String(request.query.q ?? '').trim()

    if (q === '') {
        return response.status(400).json({ error: 'Informe o termo em ?q=' })
    }

    return response.json(await UserElasticService.search(q, parsePagination(request.query)))
}

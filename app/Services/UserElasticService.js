import elastic from '../../database/connections/elastic.js'
import UserService from './UserService.js'
import { toPaginated } from '../../utils/pagination.js'

const INDEX = 'users'

// Só o que a busca precisa: NUNCA a senha
function toDocument(user) {
    return { name: user.name, email: user.email }
}

/**
 * Índice "users" no Elasticsearch. O Postgres é a fonte da verdade.
 * sync() é chamado SÓ pelo SyncElasticJob (o único que escreve no índice);
 * search() é usado pelo SearchUserController e pela Tool buscar_usuarios.
 */
export default {
    INDEX,

    async sync(id) {
        const user = await UserService.findById(id)

        if (!user) {
            const { data } = await elastic.delete(`/${INDEX}/_doc/${id}`, {
                validateStatus: (status) => status === 200 || status === 404
            })
            return data.result
        }

        const { data } = await elastic.put(`/${INDEX}/_doc/${user.id}?refresh=true`, toDocument(user))
        return data.result
    },

    // multi_match em name e email, tolerante a erro de digitação; ids do Elastic, dados do Postgres
    async search(q, { page, limit, offset }) {
        const { data } = await elastic.post(`/${INDEX}/_search`, {
            _source: false,
            from: offset,
            size: limit,
            track_total_hits: true,
            query: {
                multi_match: {
                    query: q,
                    fields: ['name', 'email'],
                    fuzziness: 'AUTO'
                }
            }
        }, {
            validateStatus: (status) => status === 200 || status === 404
        })

        const hits = data.hits?.hits ?? []
        const total = data.hits?.total?.value ?? 0
        const ids = hits.map((hit) => Number(hit._id))

        const users = await UserService.findManyByIds(ids)
        const usersById = new Map(users.map((user) => [user.id, user.toJSON()]))
        const ordered = ids.map((id) => usersById.get(id)).filter((user) => user !== undefined)

        return toPaginated({ page, limit }, total, ordered)
    }
}

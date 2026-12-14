import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import { parsePagination } from '../../../../utils/pagination.js'

const CACHE_TTL_SECONDS = 60

// GET /users?page=&limit=: diretório paginado, com cache-aside no Redis (X-Cache: HIT/MISS)
export default async function ListUserController(request, response) {
    const pagination = parsePagination(request.query)
    const key = `cache:users:${pagination.page}:${pagination.limit}`

    const { data, isHit } = await CacheService.remember('users', key, CACHE_TTL_SECONDS, () => UserService.list(pagination))

    response.set('X-Cache', isHit ? 'HIT' : 'MISS')
    return response.json(data)
}

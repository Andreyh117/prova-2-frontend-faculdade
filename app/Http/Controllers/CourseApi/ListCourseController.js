import CourseService from '../../../Services/CourseService.js'
import CacheService from '../../../Services/CacheService.js'
import { parsePagination } from '../../../../utils/pagination.js'

const CACHE_TTL_SECONDS = 60

// GET /courses?page=&limit=: paginado, com cache-aside no Redis (X-Cache: HIT/MISS)
export default async function ListCourseController(request, response) {
    const pagination = parsePagination(request.query)
    const key = `cache:courses:${pagination.page}:${pagination.limit}`

    const { data, isHit } = await CacheService.remember('courses', key, CACHE_TTL_SECONDS, () => CourseService.list(pagination))

    response.set('X-Cache', isHit ? 'HIT' : 'MISS')
    return response.json(data)
}

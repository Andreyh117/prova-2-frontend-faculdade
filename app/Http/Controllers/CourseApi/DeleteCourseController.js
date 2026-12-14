import CourseService from '../../../Services/CourseService.js'
import CacheService from '../../../Services/CacheService.js'

export default async function DeleteCourseController(request, response) {
    const deleted = await CourseService.remove(Number(request.params.id))

    if (deleted === 0) {
        return response.status(404).json({ error: 'Curso não encontrado' })
    }

    await CacheService.forget('cache:courses:')

    return response.status(204).end()
}

import CourseService from '../../../Services/CourseService.js'
import CacheService from '../../../Services/CacheService.js'

export default async function UpdateCourseController(request, response) {
    const { name, professor } = request.body ?? {}
    const course = await CourseService.update(Number(request.params.id), { name, professor })

    if (!course) {
        return response.status(404).json({ error: 'Curso não encontrado' })
    }

    await CacheService.forget('cache:courses:')

    return response.json(course)
}

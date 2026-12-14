import CourseService from '../../../Services/CourseService.js'
import CacheService from '../../../Services/CacheService.js'

export default async function CreateCourseController(request, response) {
    const { name, professor } = request.body ?? {}

    if (!name || !professor) {
        return response.status(400).json({ error: 'Informe nome e professor' })
    }

    const course = await CourseService.create({ name, professor })

    await CacheService.forget('cache:courses:')

    return response.status(201).json(course)
}

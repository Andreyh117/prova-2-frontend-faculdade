import CourseService from '../../../Services/CourseService.js'

export default async function GetCourseController(request, response) {
    const course = await CourseService.findById(Number(request.params.id))

    if (!course) {
        return response.status(404).json({ error: 'Curso não encontrado' })
    }

    return response.json(course)
}

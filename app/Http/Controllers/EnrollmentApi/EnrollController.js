import CourseService from '../../../Services/CourseService.js'

// POST /me/courses: body = array de ids de curso ([1, 2]); associa ao usuário do token na pivô course_user
export default async function EnrollController(request, response) {
    const courseIds = request.body

    const isValid = Array.isArray(courseIds) && courseIds.length > 0 && courseIds.every((id) => Number.isInteger(id) && id > 0)

    if (!isValid) {
        return response.status(400).json({ error: 'Envie um array de ids de curso' })
    }

    const { missingIds } = await CourseService.enroll(request.userId, courseIds)

    if (missingIds.length > 0) {
        return response.status(404).json({ error: 'Curso não encontrado', missingIds })
    }

    return response.status(201).json(await CourseService.listOfUser(request.userId))
}

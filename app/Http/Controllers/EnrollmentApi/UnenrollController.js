import CourseService from '../../../Services/CourseService.js'

// DELETE /me/courses/:id: desassocia o curso do usuário do token
export default async function UnenrollController(request, response) {
    const deleted = await CourseService.unenroll(request.userId, Number(request.params.id))

    if (deleted === 0) {
        return response.status(404).json({ error: 'Matrícula não encontrada' })
    }

    return response.status(204).end()
}

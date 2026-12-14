import CourseModel from '../Models/CourseModel.js'
import CourseUserModel from '../Models/CourseUserModel.js'
import UserModel from '../Models/UserModel.js'
import { toPaginated } from '../../utils/pagination.js'

/** Cursos e a matrícula (N×N usuário ↔ curso). Usado pelos Controllers, pelo chat:join e pela Tool listar_cursos */
export default {
    async list({ page, limit, offset }) {
        const { rows, count } = await CourseModel.findAndCountAll({
            order: [['id', 'ASC']],
            limit,
            offset
        })

        return toPaginated({ page, limit }, count, rows.map((course) => course.toJSON()))
    },

    async findById(id) {
        return CourseModel.findByPk(id)
    },

    async create({ name, professor }) {
        return CourseModel.create({ name, professor })
    },

    async update(id, { name, professor }) {
        const course = await CourseModel.findByPk(id)

        if (!course) {
            return null
        }

        await course.update({ name: name ?? course.name, professor: professor ?? course.professor })
        return course
    },

    async remove(id) {
        return CourseModel.destroy({ where: { id } })
    },

    // Cursos do usuário (a N×N vista do lado dele)
    async listOfUser(userId) {
        const user = await UserModel.findByPk(userId, {
            include: [{ model: CourseModel, as: 'courses', through: { attributes: [] } }],
            order: [[{ model: CourseModel, as: 'courses' }, 'id', 'ASC']]
        })

        return user?.courses.map((course) => course.toJSON()) ?? []
    },

    // Associa: recebe o array de ids; ignora os que já existem. Devolve os ids que não existem como curso
    async enroll(userId, courseIds) {
        const courses = await CourseModel.findAll({ where: { id: courseIds } })
        const foundIds = courses.map((course) => course.id)
        const missingIds = courseIds.filter((id) => !foundIds.includes(id))

        if (missingIds.length > 0) {
            return { missingIds }
        }

        await CourseUserModel.bulkCreate(
            foundIds.map((id) => ({ id_user: userId, id_course: id })),
            { ignoreDuplicates: true }
        )

        return { missingIds: [] }
    },

    // Desassocia um curso do usuário
    async unenroll(userId, courseId) {
        return CourseUserModel.destroy({ where: { id_user: userId, id_course: courseId } })
    },

    // Só quem tem a relação N×N entra na sala do chat
    async isEnrolled(userId, courseId) {
        const relation = await CourseUserModel.findOne({ where: { id_user: userId, id_course: courseId } })
        return relation !== null
    }
}

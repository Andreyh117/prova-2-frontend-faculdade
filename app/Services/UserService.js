import bcrypt from 'bcrypt'
import UserModel from '../Models/UserModel.js'
import { toPaginated } from '../../utils/pagination.js'

const SALT_ROUNDS = 10

/** Regra de negócio do usuário: usada pelos Controllers, pelo SyncElasticJob, pelas Tools e pelo reindex */
export default {
    async list({ page, limit, offset }) {
        const { rows, count } = await UserModel.findAndCountAll({
            order: [['id', 'ASC']],
            limit,
            offset
        })

        return toPaginated({ page, limit }, count, rows.map((user) => user.toJSON()))
    },

    async findById(id) {
        return UserModel.findByPk(id)
    },

    async findManyByIds(ids) {
        return UserModel.findAll({ where: { id: ids } })
    },

    async allIds() {
        const users = await UserModel.findAll({ attributes: ['id'], order: [['id', 'ASC']] })
        return users.map((user) => user.id)
    },

    async emailExists(email) {
        const user = await UserModel.findOne({ where: { email } })
        return user !== null
    },

    // Cadastro: a senha é gravada SEMPRE com hash bcrypt
    async create({ name, email, password }) {
        const hash = await bcrypt.hash(password, SALT_ROUNDS)
        const user = await UserModel.create({ name, email, password: hash })
        return UserModel.findByPk(user.id)
    },

    // Login: compara com bcrypt.compare; devolve o usuário (sem senha) ou null
    async authenticate(email, password) {
        const user = await UserModel.scope('withPassword').findOne({ where: { email } })

        if (!user) {
            return null
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return null
        }

        return UserModel.findByPk(user.id)
    },

    async update(id, { name, email }) {
        const user = await UserModel.findByPk(id)

        if (!user) {
            return null
        }

        await user.update({ name: name ?? user.name, email: email ?? user.email })
        return user
    },

    async setPicture(id, fileName) {
        const user = await UserModel.findByPk(id)
        await user.update({ picture: fileName })
        return user
    },

    async remove(id) {
        return UserModel.destroy({ where: { id } })
    }
}

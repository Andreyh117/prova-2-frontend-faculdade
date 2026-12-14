import AddressModel from '../Models/AddressModel.js'
import { toPaginated } from '../../utils/pagination.js'

/** Endereços (1×N com o usuário). O dono vem SEMPRE do token (userId), nunca do corpo */
export default {
    async listOfUser(userId, { page, limit, offset }) {
        const { rows, count } = await AddressModel.findAndCountAll({
            where: { id_user: userId },
            order: [['id', 'ASC']],
            limit,
            offset
        })

        return toPaginated({ page, limit }, count, rows.map((address) => address.toJSON()))
    },

    async findOfUser(userId, id) {
        return AddressModel.findOne({ where: { id, id_user: userId } })
    },

    async create(userId, { name, district, city }) {
        return AddressModel.create({ id_user: userId, name, district, city })
    },

    async update(userId, id, { name, district, city }) {
        const address = await AddressModel.findOne({ where: { id, id_user: userId } })

        if (!address) {
            return null
        }

        await address.update({
            name: name ?? address.name,
            district: district ?? address.district,
            city: city ?? address.city
        })

        return address
    },

    async remove(userId, id) {
        return AddressModel.destroy({ where: { id, id_user: userId } })
    }
}

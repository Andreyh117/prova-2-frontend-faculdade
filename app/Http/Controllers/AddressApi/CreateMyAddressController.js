import AddressService from '../../../Services/AddressService.js'

// POST /me/addresses: o dono é o usuário do token (nunca vem no corpo)
export default async function CreateMyAddressController(request, response) {
    const { name, district, city } = request.body ?? {}

    if (!name || !district || !city) {
        return response.status(400).json({ error: 'Informe endereço, bairro e cidade' })
    }

    const address = await AddressService.create(request.userId, { name, district, city })

    return response.status(201).json(address)
}

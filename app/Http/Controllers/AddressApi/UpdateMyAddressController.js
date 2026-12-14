import AddressService from '../../../Services/AddressService.js'

// PUT /me/addresses/:id: só altera endereço do próprio usuário
export default async function UpdateMyAddressController(request, response) {
    const { name, district, city } = request.body ?? {}
    const address = await AddressService.update(request.userId, Number(request.params.id), { name, district, city })

    if (!address) {
        return response.status(404).json({ error: 'Endereço não encontrado' })
    }

    return response.json(address)
}

import AddressService from '../../../Services/AddressService.js'

// GET /me/addresses/:id: só acha se o endereço for do usuário do token
export default async function GetMyAddressController(request, response) {
    const address = await AddressService.findOfUser(request.userId, Number(request.params.id))

    if (!address) {
        return response.status(404).json({ error: 'Endereço não encontrado' })
    }

    return response.json(address)
}

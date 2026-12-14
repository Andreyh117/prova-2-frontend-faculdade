import AddressService from '../../../Services/AddressService.js'

// DELETE /me/addresses/:id: só exclui endereço do próprio usuário
export default async function DeleteMyAddressController(request, response) {
    const deleted = await AddressService.remove(request.userId, Number(request.params.id))

    if (deleted === 0) {
        return response.status(404).json({ error: 'Endereço não encontrado' })
    }

    return response.status(204).end()
}

import AddressService from '../../../Services/AddressService.js'
import { parsePagination } from '../../../../utils/pagination.js'

// GET /me/addresses: os endereços do usuário do token
export default async function ListMyAddressController(request, response) {
    return response.json(await AddressService.listOfUser(request.userId, parsePagination(request.query)))
}

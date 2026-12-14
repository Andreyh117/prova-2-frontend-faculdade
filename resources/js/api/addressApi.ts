import { createCrudApi } from "./crudApi"
import type { Address, AddressCreate } from "../types/models"

// CRUD do que pertence ao usuário: /me/addresses (o dono vem do token)
export const addressApi = createCrudApi<Address, AddressCreate>("me/addresses")

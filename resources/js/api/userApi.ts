import clientApi from "./_clientApi"
import type { CacheStatus, Paginated, User } from "../types/models"

export type UsersPage = {
    result: Paginated<User>
    cache: CacheStatus
}

// GET /users: diretório paginado; o X-Cache mostra se veio do Redis
export const listUsersApi = async (page: number, limit = 10): Promise<UsersPage> => {
    const response = await clientApi.get<Paginated<User>>("/users", { params: { page, limit } })
    const cache: CacheStatus = response.headers["x-cache"] === "HIT" ? "HIT" : "MISS"

    return { result: response.data, cache }
}

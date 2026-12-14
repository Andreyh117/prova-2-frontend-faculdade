import clientApi from "./_clientApi"
import type { Paginated, User } from "../types/models"

// GET /search/users?q=: busca no Elasticsearch; signal cancela a busca anterior
export const searchUsersApi = async (q: string, page: number, signal?: AbortSignal): Promise<Paginated<User>> => {
    const { data } = await clientApi.get<Paginated<User>>("/search/users", { params: { q, page }, signal })
    return data
}

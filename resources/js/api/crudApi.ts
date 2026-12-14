import clientApi from "./_clientApi"
import type { Paginated } from "../types/models"

// Peça genérica do grupo: o mesmo código tipado atende qualquer recurso com CRUD
export const createCrudApi = <T extends { id: number }, TCreate, TUpdate = Partial<TCreate>>(resource: string) => ({
    list: async (page: number, limit = 10): Promise<Paginated<T>> => {
        const { data } = await clientApi.get<Paginated<T>>(`/${resource}`, { params: { page, limit } })
        return data
    },
    get: async (id: number): Promise<T> => {
        const { data } = await clientApi.get<T>(`/${resource}/${id}`)
        return data
    },
    create: async (body: TCreate): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, body)
        return data
    },
    update: async (id: number, body: TUpdate): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)
        return data
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`)
    }
})

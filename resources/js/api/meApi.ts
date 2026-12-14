import clientApi from "./_clientApi"
import type { User, UserUpdate } from "../types/models"

// API Contextual: nenhuma função recebe id de usuário; o cookie diz quem é

export const getMeApi = async (): Promise<User> => {
    const { data } = await clientApi.get<User>("/me")
    return data
}

export const updateMeApi = async (body: UserUpdate): Promise<User> => {
    const { data } = await clientApi.put<User>("/me", body)
    return data
}

export const uploadPictureApi = async (file: File): Promise<User> => {
    const form = new FormData()
    form.append("image", file)
    const { data } = await clientApi.post<User>("/me/picture", form)
    return data
}

// A rota exige o cookie e <img src> não manda cabeçalho: baixa como blob e a view usa URL.createObjectURL
export const getPictureApi = async (): Promise<Blob> => {
    const { data } = await clientApi.get<Blob>("/me/picture", { responseType: "blob" })
    return data
}

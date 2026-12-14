import { AxiosError } from "axios"
import type { ApiError } from "../types/models"

// Mensagem legível: o campo "error" da API ou o texto padrão
export const getErrorMessage = (error: unknown, fallback = "Algo deu errado"): string => {
    if (!(error instanceof AxiosError)) {
        return fallback
    }

    const data: Partial<ApiError> | undefined = error.response?.data

    return data?.error ?? fallback
}

import { useEffect, useState } from "react"
import type { Paginated } from "../types/models"
import { getErrorMessage } from "../utils/getErrorMessage"

type UseCrudListResult<T> = {
    page: number
    setPage: (page: number) => void
    result: Paginated<T> | null
    error: string
    isLoading: boolean
    reload: () => void
}

// Hook próprio e genérico: lista paginada de qualquer entidade (endereços, cursos...) com os três estados
export const useCrudList = <T,>(list: (page: number) => Promise<Paginated<T>>): UseCrudListResult<T> => {
    const [page, setPage] = useState(1)
    const [result, setResult] = useState<Paginated<T> | null>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [version, setVersion] = useState(0)

    useEffect(() => {
        const state = { isActive: true }

        const load = async () => {
            setIsLoading(true)
            setError("")

            try {
                const loaded = await list(page)
                if (state.isActive) setResult(loaded)
            } catch (err) {
                if (state.isActive) setError(getErrorMessage(err, "Erro ao carregar a lista"))
            }

            if (state.isActive) setIsLoading(false)
        }

        load()

        return () => {
            state.isActive = false
        }
    }, [page, version, list])

    const reload = () => setVersion((current) => current + 1)

    return { page, setPage, result, error, isLoading, reload }
}

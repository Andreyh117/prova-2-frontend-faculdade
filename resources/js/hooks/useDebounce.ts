import { useEffect, useState } from "react"

// Hook próprio e genérico: devolve o valor só depois de "delay" ms sem mudança (a busca não dispara a cada tecla)
export const useDebounce = <T,>(value: T, delay = 300): T => {
    const [debounced, setDebounced] = useState<T>(value)

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay)
        return () => clearTimeout(timer)
    }, [value, delay])

    return debounced
}

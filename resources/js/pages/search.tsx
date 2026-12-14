import { createRoot } from "react-dom/client"
import { useEffect, useState } from "react"
import { isCancel } from "axios"
import "../../css/app.css"
import { Page } from "../components/Page"
import { ErrorAlert, Loading } from "../components/Status"
import { useDebounce } from "../hooks/useDebounce"
import { searchUsersApi } from "../api/searchApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Paginated, User } from "../types/models"

const DEBOUNCE_MS = 300

// V8 - Busca: debounce de ~300 ms depois da última tecla; o efeito cancela a busca anterior (limpeza)
const Search = () => {
    const [term, setTerm] = useState("")
    const debouncedTerm = useDebounce(term.trim(), DEBOUNCE_MS)
    const [result, setResult] = useState<Paginated<User> | null>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        if (debouncedTerm === "") {
            setResult(null)
            return
        }

        const controller = new AbortController()

        const load = async () => {
            setIsLoading(true)
            setError("")

            try {
                setResult(await searchUsersApi(debouncedTerm, 1, controller.signal))
            } catch (err) {
                if (isCancel(err)) return
                setError(getErrorMessage(err, "Erro na busca"))
            }

            setIsLoading(false)
        }

        load()

        return () => controller.abort()
    }, [debouncedTerm])

    return (
        <div style={{ maxWidth: 640 }}>
            <input className="form-control mb-3" placeholder="Buscar usuário por nome ou e-mail (tolera erro de digitação)" value={term} onChange={(event) => setTerm(event.target.value)} />

            {isLoading && <Loading text="Buscando..." />}
            <ErrorAlert message={error} />

            {result && (
                <>
                    <p className="small text-secondary">{result.total} resultado(s) para "{debouncedTerm}"</p>
                    <ul className="list-group">
                        {result.data.map(({ id, name, email }) => (
                            <li key={id} className="list-group-item">{name} <small className="text-secondary">{email}</small></li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    )
}

createRoot(document.getElementById("root")!).render(
    <Page active="search" title="Busca">{() => <Search />}</Page>
)

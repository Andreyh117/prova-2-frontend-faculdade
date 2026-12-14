import { createRoot } from "react-dom/client"
import { useEffect, useState } from "react"
import "../../css/app.css"
import { Page } from "../components/Page"
import { Pagination } from "../components/Pagination"
import { ErrorAlert, Loading } from "../components/Status"
import { listUsersApi } from "../api/userApi"
import type { UsersPage } from "../api/userApi"
import { getErrorMessage } from "../utils/getErrorMessage"

// V2 - Lista paginada (diretório de usuários), com o selo HIT/MISS do cache
const UsersList = () => {
    const [page, setPage] = useState(1)
    const [usersPage, setUsersPage] = useState<UsersPage | null>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const state = { isActive: true }

        const load = async () => {
            setIsLoading(true)
            setError("")

            try {
                const loaded = await listUsersApi(page)
                if (state.isActive) setUsersPage(loaded)
            } catch (err) {
                if (state.isActive) setError(getErrorMessage(err, "Erro ao carregar os usuários"))
            }

            if (state.isActive) setIsLoading(false)
        }

        load()

        return () => {
            state.isActive = false
        }
    }, [page])

    const cache = usersPage?.cache

    return (
        <>
            <div className="mb-2">
                Cache: {cache && <span className={`badge ${cache === "HIT" ? "bg-success" : "bg-secondary"}`}>{cache}</span>}
            </div>

            {isLoading && <Loading />}
            <ErrorAlert message={error} />

            {usersPage && (
                <>
                    <table className="table table-striped">
                        <thead>
                            <tr><th>#</th><th>Nome</th><th>E-mail</th><th>Foto</th></tr>
                        </thead>
                        <tbody>
                            {usersPage.result.data.map(({ id, name, email, picture }) => (
                                <tr key={id}>
                                    <td>{id}</td>
                                    <td>{name}</td>
                                    <td>{email}</td>
                                    <td>{picture ? "sim" : "não"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <Pagination page={usersPage.result.page} next={usersPage.result.next} total={usersPage.result.total} onChange={setPage} />
                </>
            )}
        </>
    )
}

createRoot(document.getElementById("root")!).render(
    <Page active="users" title="Usuários">{() => <UsersList />}</Page>
)

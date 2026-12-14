import type { ReactNode } from "react"
import { useAxios } from "../hooks/useAxios"
import { Header } from "./Header"
import type { MenuKey } from "./Header"
import { ErrorAlert, Loading } from "./Status"
import { goToLogin, hasAuthCookie } from "../utils/authCookie"
import type { User } from "../types/models"

type PageProps = {
    active: MenuKey
    title: string
    children: (user: User) => ReactNode
}

// Layout das telas logadas. Sem token, sem tela: sem cookie vai para o login; o /me com 401 também (interceptor)
export const Page = ({ active, title, children }: PageProps) => {
    const isLogged = hasAuthCookie()
    const { data: user, error, isLoading } = useAxios<User>(isLogged ? "/me" : null)

    if (!isLogged) {
        goToLogin()
        return null
    }

    return (
        <>
            <Header userName={user?.name ?? ""} active={active} />
            <main className="container py-4">
                <h1 className="h3 mb-4">{title}</h1>
                {isLoading && <Loading />}
                <ErrorAlert message={error} />
                {user && children(user)}
            </main>
        </>
    )
}

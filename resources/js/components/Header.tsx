import { clearAuthCookie, goToLogin } from "../utils/authCookie"

export type MenuKey = "users" | "profile" | "picture" | "addresses" | "courses" | "enrollment" | "search" | "chat"

type HeaderProps = {
    userName: string
    active: MenuKey
}

const MENU: { key: MenuKey; href: string; label: string }[] = [
    { key: "users", href: "/users", label: "Usuários" },
    { key: "profile", href: "/profile", label: "Meu perfil" },
    { key: "picture", href: "/picture", label: "Minha foto" },
    { key: "addresses", href: "/addresses", label: "Meus endereços" },
    { key: "courses", href: "/courses", label: "Cursos" },
    { key: "enrollment", href: "/enrollment", label: "Minha matrícula" },
    { key: "search", href: "/search", label: "Busca" },
    { key: "chat", href: "/chat", label: "Chat" }
]

// Menu comum a todas as páginas logadas, com o botão de sair
export const Header = ({ userName, active }: HeaderProps) => {
    const handleLogout = () => {
        clearAuthCookie()
        goToLogin()
    }

    return (
        <header className="bg-primary text-white shadow-sm">
            <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2 py-2">
                <a className="h5 m-0 text-white text-decoration-none" href="/users">Faculdade</a>

                <nav className="nav flex-wrap">
                    {MENU.map(({ key, href, label }) => (
                        <a key={key} href={href} className={`nav-link text-white ${key === active ? "fw-bold text-decoration-underline" : ""}`}>
                            {label}
                        </a>
                    ))}
                </nav>

                <div className="d-flex align-items-center gap-2">
                    <span className="small">{userName}</span>
                    <button type="button" className="btn btn-light btn-sm" onClick={handleLogout}>Sair</button>
                </div>
            </div>
        </header>
    )
}

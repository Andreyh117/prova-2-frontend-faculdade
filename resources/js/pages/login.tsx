import { createRoot } from "react-dom/client"
import { useState } from "react"
import type { FormEvent } from "react"
import "../../css/app.css"
import { loginApi, registerApi } from "../api/authApi"
import { saveAuthCookie } from "../utils/authCookie"
import { getErrorMessage } from "../utils/getErrorMessage"
import { ErrorAlert, SuccessAlert } from "../components/Status"

// V1 - Login e cadastro
const LoginPage = () => {
    const [isRegister, setIsRegister] = useState(false)
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const handleToggleMode = () => {
        setIsRegister(!isRegister)
        setError("")
        setSuccess("")
    }

    const login = async () => {
        const { token, expiresIn } = await loginApi({ email, password })
        saveAuthCookie(token, expiresIn)
        window.location.href = "/users"
    }

    const register = async () => {
        await registerApi({ name, email, password })
        setSuccess(`Conta criada para ${email}. Agora é só entrar.`)
        setIsRegister(false)
        setPassword("")
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")

        if (password.length < 6) {
            setError("A senha precisa ter ao menos 6 caracteres")
            return
        }

        setIsLoading(true)

        try {
            await (isRegister ? register() : login())
        } catch (err) {
            setError(getErrorMessage(err, isRegister ? "Erro ao criar a conta" : "E-mail ou senha inválidos"))
        }

        setIsLoading(false)
    }

    return (
        <main className="container py-5" style={{ maxWidth: 420 }}>
            <h1 className="h3 text-center mb-4">{isRegister ? "Criar conta" : "Entrar"}</h1>

            <form className="d-flex flex-column gap-3" onSubmit={handleSubmit}>
                {isRegister && (
                    <input className="form-control" placeholder="Nome" required value={name} onChange={(event) => setName(event.target.value)} />
                )}
                <input className="form-control" type="email" placeholder="E-mail" required value={email} onChange={(event) => setEmail(event.target.value)} />
                <input className="form-control" type="password" placeholder="Senha" required value={password} onChange={(event) => setPassword(event.target.value)} />

                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                    {isLoading ? "Aguarde..." : (isRegister ? "Criar conta" : "Entrar")}
                </button>
            </form>

            <ErrorAlert message={error} />
            <SuccessAlert message={success} />

            <button type="button" className="btn btn-link w-100 mt-2" onClick={handleToggleMode}>
                {isRegister ? "Já tenho conta: entrar" : "Não tem conta? Criar conta"}
            </button>
        </main>
    )
}

createRoot(document.getElementById("root")!).render(<LoginPage />)

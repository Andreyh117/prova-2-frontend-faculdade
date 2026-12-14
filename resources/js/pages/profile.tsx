import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState } from "react"
import type { FormEvent } from "react"
import "../../css/app.css"
import { Page } from "../components/Page"
import { ErrorAlert, SuccessAlert } from "../components/Status"
import { updateMeApi } from "../api/meApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { User } from "../types/models"

// V3 - Meu perfil: formulário controlado com os dados do PRÓPRIO usuário (GET /me, PUT /me)
const ProfileForm = ({ user }: { user: User }) => {
    const [name, setName] = useState(user.name)
    const [email, setEmail] = useState(user.email)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const nameRef = useRef<HTMLInputElement>(null)

    // Foco no nome ao abrir a tela
    useEffect(() => {
        nameRef.current?.focus()
    }, [])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")

        if (name.trim().length < 2) {
            setError("O nome precisa ter ao menos 2 letras")
            nameRef.current?.focus()
            return
        }

        setIsSaving(true)

        try {
            const updated = await updateMeApi({ name: name.trim(), email: email.trim() })
            setSuccess(`Perfil salvo: ${updated.name} (${updated.email})`)
        } catch (err) {
            setError(getErrorMessage(err, "Erro ao salvar o perfil"))
        }

        setIsSaving(false)
    }

    return (
        <form className="d-flex flex-column gap-3" style={{ maxWidth: 480 }} onSubmit={handleSubmit}>
            <label className="form-label m-0">Nome</label>
            <input ref={nameRef} className="form-control" required value={name} onChange={(event) => setName(event.target.value)} />

            <label className="form-label m-0">E-mail</label>
            <input className="form-control" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />

            <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? "Salvando..." : "Salvar"}</button>

            <ErrorAlert message={error} />
            <SuccessAlert message={success} />
        </form>
    )
}

createRoot(document.getElementById("root")!).render(
    <Page active="profile" title="Meu perfil">{(user) => <ProfileForm user={user} />}</Page>
)

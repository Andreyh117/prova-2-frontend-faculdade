import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState } from "react"
import type { ChangeEvent } from "react"
import "../../css/app.css"
import { Page } from "../components/Page"
import { ErrorAlert, Loading, SuccessAlert } from "../components/Status"
import { getPictureApi, uploadPictureApi } from "../api/meApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { User } from "../types/models"

const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"]

const extensionOf = (fileName: string): string => fileName.split(".").pop()?.toLowerCase() ?? ""

// V4 - Upload de imagem (minha foto): preview antes de enviar, rejeita extensão inválida, envia e mostra
const PictureUpload = ({ user }: { user: User }) => {
    const [currentUrl, setCurrentUrl] = useState<string | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [file, setFile] = useState<File | null>(null)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isLoading, setIsLoading] = useState(user.picture !== null)
    const [isSending, setIsSending] = useState(false)
    const [version, setVersion] = useState(0)
    const inputRef = useRef<HTMLInputElement>(null)

    // Foto atual: baixa como blob (a rota exige o cookie) e cria uma URL local
    useEffect(() => {
        if (user.picture === null && version === 0) {
            return
        }

        const state = { url: "" }

        const load = async () => {
            setIsLoading(true)

            try {
                const blob = await getPictureApi()
                state.url = URL.createObjectURL(blob)
                setCurrentUrl(state.url)
            } catch (err) {
                setError(getErrorMessage(err, "Erro ao carregar a foto"))
            }

            setIsLoading(false)
        }

        load()

        return () => {
            if (state.url) URL.revokeObjectURL(state.url)
        }
    }, [user.picture, version])

    // Preview: URL local do arquivo escolhido, liberada quando troca
    useEffect(() => {
        if (!file) {
            setPreviewUrl(null)
            return
        }

        const url = URL.createObjectURL(file)
        setPreviewUrl(url)

        return () => URL.revokeObjectURL(url)
    }, [file])

    const handleChooseClick = () => inputRef.current?.click()

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const chosen = event.target.files?.[0] ?? null
        setError("")
        setSuccess("")

        if (chosen && !ALLOWED_EXTENSIONS.includes(extensionOf(chosen.name))) {
            setError(`Extensão inválida. Permitidas: ${ALLOWED_EXTENSIONS.join(", ")}`)
            setFile(null)
            return
        }

        setFile(chosen)
    }

    const handleSendClick = async () => {
        if (!file) {
            setError("Escolha uma imagem")
            return
        }

        setIsSending(true)
        setError("")

        try {
            await uploadPictureApi(file)
            setSuccess("Foto enviada!")
            setFile(null)
            setVersion((current) => current + 1)
        } catch (err) {
            setError(getErrorMessage(err, "Erro ao enviar a foto"))
        }

        setIsSending(false)
    }

    return (
        <div className="d-flex flex-column gap-3" style={{ maxWidth: 480 }}>
            <div>
                <h2 className="h6">Foto atual</h2>
                {isLoading && <Loading />}
                {currentUrl && <img src={currentUrl} alt="Minha foto" className="img-thumbnail" style={{ maxWidth: 200 }} />}
                {!isLoading && !currentUrl && <p className="text-secondary">Sem foto ainda.</p>}
            </div>

            <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,.gif,.webp" className="d-none" onChange={handleFileChange} />
            <button type="button" className="btn btn-outline-primary" onClick={handleChooseClick}>Escolher imagem</button>

            {previewUrl && (
                <div>
                    <h2 className="h6">Preview</h2>
                    <img src={previewUrl} alt="Preview" className="img-thumbnail" style={{ maxWidth: 200 }} />
                </div>
            )}

            <button type="button" className="btn btn-primary" disabled={!file || isSending} onClick={handleSendClick}>
                {isSending ? "Enviando..." : "Enviar foto"}
            </button>

            <ErrorAlert message={error} />
            <SuccessAlert message={success} />
        </div>
    )
}

createRoot(document.getElementById("root")!).render(
    <Page active="picture" title="Minha foto">{(user) => <PictureUpload user={user} />}</Page>
)

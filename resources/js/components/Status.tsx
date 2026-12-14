// Os estados visíveis de toda tela que fala com a API: carregando, erro e sucesso

export const Loading = ({ text = "Carregando..." }: { text?: string }) => (
    <div className="d-flex align-items-center gap-2 text-secondary my-3">
        <div className="spinner-border spinner-border-sm" role="status" />
        <span>{text}</span>
    </div>
)

export const ErrorAlert = ({ message }: { message: string }) => {
    if (message === "") {
        return null
    }

    return <div className="alert alert-danger my-3">{message}</div>
}

export const SuccessAlert = ({ message }: { message: string }) => {
    if (message === "") {
        return null
    }

    return <div className="alert alert-success my-3">{message}</div>
}

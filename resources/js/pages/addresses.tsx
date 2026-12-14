import { createRoot } from "react-dom/client"
import { useState } from "react"
import type { FormEvent } from "react"
import "../../css/app.css"
import { Page } from "../components/Page"
import { Pagination } from "../components/Pagination"
import { ErrorAlert, Loading, SuccessAlert } from "../components/Status"
import { useCrudList } from "../hooks/useCrudList"
import { addressApi } from "../api/addressApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Address, AddressCreate } from "../types/models"

const EMPTY_ADDRESS: AddressCreate = { name: "", district: "", city: "" }

type AddressFormProps = {
    editing: Address | null
    onSaved: (message: string) => void
    onCancel: () => void
}

// Formulário controlado: cria ou edita (o estado de "quem está em edição" fica no pai)
const AddressForm = ({ editing, onSaved, onCancel }: AddressFormProps) => {
    const [form, setForm] = useState<AddressCreate>(editing ? { name: editing.name, district: editing.district, city: editing.city } : EMPTY_ADDRESS)
    const [error, setError] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    const handleChange = (field: keyof AddressCreate, value: string) => setForm({ ...form, [field]: value })

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")

        const isIncomplete = Object.values(form).some((value) => value.trim() === "")

        if (isIncomplete) {
            setError("Preencha endereço, bairro e cidade")
            return
        }

        setIsSaving(true)

        try {
            const saved = editing ? await addressApi.update(editing.id, form) : await addressApi.create(form)
            setForm(EMPTY_ADDRESS)
            onSaved(`Endereço "${saved.name}" salvo`)
        } catch (err) {
            setError(getErrorMessage(err, "Erro ao salvar o endereço"))
        }

        setIsSaving(false)
    }

    return (
        <form className="row g-2 mb-3" onSubmit={handleSubmit}>
            <div className="col-md-4"><input className="form-control" placeholder="Endereço" value={form.name} onChange={(event) => handleChange("name", event.target.value)} /></div>
            <div className="col-md-3"><input className="form-control" placeholder="Bairro" value={form.district} onChange={(event) => handleChange("district", event.target.value)} /></div>
            <div className="col-md-3"><input className="form-control" placeholder="Cidade" value={form.city} onChange={(event) => handleChange("city", event.target.value)} /></div>
            <div className="col-md-2 d-flex gap-1">
                <button type="submit" className="btn btn-primary" disabled={isSaving}>{editing ? "Salvar" : "Adicionar"}</button>
                {editing && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>}
            </div>
            <div className="col-12"><ErrorAlert message={error} /></div>
        </form>
    )
}

type AddressItemProps = {
    address: Address
    onEdit: (address: Address) => void
    onDelete: (address: Address) => void
}

const AddressItem = ({ address, onEdit, onDelete }: AddressItemProps) => {
    const handleEditClick = () => onEdit(address)
    const handleDeleteClick = () => onDelete(address)

    return (
        <li className="list-group-item d-flex justify-content-between align-items-center">
            <span>{address.name} · {address.district} · {address.city}</span>
            <span className="d-flex gap-1">
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={handleEditClick}>Editar</button>
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={handleDeleteClick}>Excluir</button>
            </span>
        </li>
    )
}

// V5 - Entidade do usuário (meus endereços): lista, cria, edita e exclui; o estado fica levantado aqui
const Addresses = () => {
    const { result, error, isLoading, setPage, reload } = useCrudList<Address>(addressApi.list)
    const [editing, setEditing] = useState<Address | null>(null)
    const [message, setMessage] = useState("")
    const [actionError, setActionError] = useState("")

    const handleSaved = (text: string) => {
        setEditing(null)
        setMessage(text)
        reload()
    }

    const handleCancel = () => setEditing(null)

    const handleDelete = async ({ id, name }: Address) => {
        setActionError("")

        try {
            await addressApi.remove(id)
            setMessage(`Endereço "${name}" excluído`)
            reload()
        } catch (err) {
            setActionError(getErrorMessage(err, "Erro ao excluir"))
        }
    }

    return (
        <>
            <AddressForm key={editing?.id ?? "novo"} editing={editing} onSaved={handleSaved} onCancel={handleCancel} />
            <SuccessAlert message={message} />
            <ErrorAlert message={actionError} />
            {isLoading && <Loading />}
            <ErrorAlert message={error} />

            {result && result.data.length === 0 && <p className="text-secondary">Nenhum endereço cadastrado.</p>}

            {result && (
                <>
                    <ul className="list-group">
                        {result.data.map((address) => (
                            <AddressItem key={address.id} address={address} onEdit={setEditing} onDelete={handleDelete} />
                        ))}
                    </ul>
                    <Pagination page={result.page} next={result.next} total={result.total} onChange={setPage} />
                </>
            )}
        </>
    )
}

createRoot(document.getElementById("root")!).render(
    <Page active="addresses" title="Meus endereços">{() => <Addresses />}</Page>
)

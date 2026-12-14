import { createRoot } from "react-dom/client"
import { useState } from "react"
import type { FormEvent } from "react"
import "../../css/app.css"
import { Page } from "../components/Page"
import { Pagination } from "../components/Pagination"
import { ErrorAlert, Loading, SuccessAlert } from "../components/Status"
import { useCrudList } from "../hooks/useCrudList"
import { courseApi } from "../api/courseApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Course, CourseCreate } from "../types/models"

const EMPTY_COURSE: CourseCreate = { name: "", professor: "" }

type CourseFormProps = {
    editing: Course | null
    onSaved: (message: string) => void
    onCancel: () => void
}

const CourseForm = ({ editing, onSaved, onCancel }: CourseFormProps) => {
    const [form, setForm] = useState<CourseCreate>(editing ? { name: editing.name, professor: editing.professor } : EMPTY_COURSE)
    const [error, setError] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    const handleChange = (field: keyof CourseCreate, value: string) => setForm({ ...form, [field]: value })

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")

        if (form.name.trim() === "" || form.professor.trim() === "") {
            setError("Preencha nome e professor")
            return
        }

        setIsSaving(true)

        try {
            const saved = editing ? await courseApi.update(editing.id, form) : await courseApi.create(form)
            setForm(EMPTY_COURSE)
            onSaved(`Curso "${saved.name}" salvo`)
        } catch (err) {
            setError(getErrorMessage(err, "Erro ao salvar o curso"))
        }

        setIsSaving(false)
    }

    return (
        <form className="row g-2 mb-3" onSubmit={handleSubmit}>
            <div className="col-md-5"><input className="form-control" placeholder="Nome do curso" value={form.name} onChange={(event) => handleChange("name", event.target.value)} /></div>
            <div className="col-md-5"><input className="form-control" placeholder="Professor" value={form.professor} onChange={(event) => handleChange("professor", event.target.value)} /></div>
            <div className="col-md-2 d-flex gap-1">
                <button type="submit" className="btn btn-primary" disabled={isSaving}>{editing ? "Salvar" : "Adicionar"}</button>
                {editing && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>}
            </div>
            <div className="col-12"><ErrorAlert message={error} /></div>
        </form>
    )
}

type CourseRowProps = {
    course: Course
    onEdit: (course: Course) => void
    onDelete: (course: Course) => void
}

const CourseRow = ({ course, onEdit, onDelete }: CourseRowProps) => {
    const handleEditClick = () => onEdit(course)
    const handleDeleteClick = () => onDelete(course)

    return (
        <tr>
            <td>{course.id}</td>
            <td>{course.name}</td>
            <td>{course.professor}</td>
            <td className="text-end">
                <button type="button" className="btn btn-sm btn-outline-primary me-1" onClick={handleEditClick}>Editar</button>
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={handleDeleteClick}>Excluir</button>
            </td>
        </tr>
    )
}

// V6 - Outra entidade (cursos): CRUD completo, reaproveitando o mesmo hook (useCrudList) e componentes
const Courses = () => {
    const { result, error, isLoading, setPage, reload } = useCrudList<Course>(courseApi.list)
    const [editing, setEditing] = useState<Course | null>(null)
    const [message, setMessage] = useState("")
    const [actionError, setActionError] = useState("")

    const handleSaved = (text: string) => {
        setEditing(null)
        setMessage(text)
        reload()
    }

    const handleCancel = () => setEditing(null)

    const handleDelete = async ({ id, name }: Course) => {
        setActionError("")

        try {
            await courseApi.remove(id)
            setMessage(`Curso "${name}" excluído`)
            reload()
        } catch (err) {
            setActionError(getErrorMessage(err, "Erro ao excluir o curso"))
        }
    }

    return (
        <>
            <CourseForm key={editing?.id ?? "novo"} editing={editing} onSaved={handleSaved} onCancel={handleCancel} />
            <SuccessAlert message={message} />
            <ErrorAlert message={actionError} />
            {isLoading && <Loading />}
            <ErrorAlert message={error} />

            {result && (
                <>
                    <table className="table table-striped">
                        <thead><tr><th>#</th><th>Curso</th><th>Professor</th><th /></tr></thead>
                        <tbody>
                            {result.data.map((course) => (
                                <CourseRow key={course.id} course={course} onEdit={setEditing} onDelete={handleDelete} />
                            ))}
                        </tbody>
                    </table>
                    <Pagination page={result.page} next={result.next} total={result.total} onChange={setPage} />
                </>
            )}
        </>
    )
}

createRoot(document.getElementById("root")!).render(
    <Page active="courses" title="Cursos">{() => <Courses />}</Page>
)

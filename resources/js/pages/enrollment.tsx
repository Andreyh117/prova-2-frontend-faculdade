import { createRoot } from "react-dom/client"
import { useEffect, useState } from "react"
import "../../css/app.css"
import { Page } from "../components/Page"
import { ErrorAlert, Loading, SuccessAlert } from "../components/Status"
import { courseApi } from "../api/courseApi"
import { enrollApi, listMyCoursesApi, unenrollApi } from "../api/enrollmentApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Course } from "../types/models"

const ALL_COURSES_LIMIT = 50

const toggleCourse = (selectedIds: number[], courseId: number): number[] => {
    const isSelected = selectedIds.includes(courseId)
    if (isSelected) {
        return selectedIds.filter((id) => id !== courseId)
    }
    return [...selectedIds, courseId]
}

// V7 - Relação N×N (minha matrícula): caixas de seleção para associar e desassociar
const Enrollment = () => {
    const [courses, setCourses] = useState<Course[]>([])
    const [savedIds, setSavedIds] = useState<number[]>([])
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        const load = async () => {
            try {
                // Duas chamadas independentes: em paralelo
                const [allCourses, myCourses] = await Promise.all([courseApi.list(1, ALL_COURSES_LIMIT), listMyCoursesApi()])
                const myIds = myCourses.map(({ id }) => id)
                setCourses(allCourses.data)
                setSavedIds(myIds)
                setSelectedIds(myIds)
            } catch (err) {
                setError(getErrorMessage(err, "Erro ao carregar os cursos"))
            }

            setIsLoading(false)
        }

        load()
    }, [])

    const handleToggle = (courseId: number) => setSelectedIds(toggleCourse(selectedIds, courseId))

    const handleSaveClick = async () => {
        setError("")
        setSuccess("")
        setIsSaving(true)

        const addedIds = selectedIds.filter((id) => !savedIds.includes(id))
        const removedIds = savedIds.filter((id) => !selectedIds.includes(id))

        try {
            // Associa enviando o array de ids; desassocia cada removido (em paralelo)
            await Promise.all([
                ...(addedIds.length > 0 ? [enrollApi(addedIds)] : []),
                ...removedIds.map((id) => unenrollApi(id))
            ])
            setSavedIds(selectedIds)
            setSuccess(`Matrícula salva: ${addedIds.length} adicionado(s), ${removedIds.length} removido(s)`)
        } catch (err) {
            setError(getErrorMessage(err, "Erro ao salvar a matrícula"))
        }

        setIsSaving(false)
    }

    if (isLoading) {
        return <Loading />
    }

    return (
        <div style={{ maxWidth: 520 }}>
            <ul className="list-group mb-3">
                {courses.map(({ id, name, professor }) => (
                    <li key={id} className="list-group-item">
                        <label className="form-check-label d-flex gap-2">
                            <input type="checkbox" className="form-check-input" checked={selectedIds.includes(id)} onChange={() => handleToggle(id)} />
                            {name} <small className="text-secondary">({professor})</small>
                        </label>
                    </li>
                ))}
            </ul>

            <button type="button" className="btn btn-primary" disabled={isSaving} onClick={handleSaveClick}>
                {isSaving ? "Salvando..." : "Salvar matrícula"}
            </button>

            <ErrorAlert message={error} />
            <SuccessAlert message={success} />
        </div>
    )
}

createRoot(document.getElementById("root")!).render(
    <Page active="enrollment" title="Minha matrícula">{() => <Enrollment />}</Page>
)

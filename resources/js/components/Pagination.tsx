type PaginationProps = {
    page: number
    next: number | null
    total: number
    onChange: (page: number) => void
}

// "Anterior" / "Próxima": o botão Próxima depende do campo next da API
export const Pagination = ({ page, next, total, onChange }: PaginationProps) => {
    const handlePrevious = () => onChange(page - 1)
    const handleNext = () => onChange(next ?? page)

    return (
        <div className="d-flex align-items-center gap-2 my-3">
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={page <= 1} onClick={handlePrevious}>Anterior</button>
            <span className="small">Página {page} · {total} registro(s)</span>
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={next === null} onClick={handleNext}>Próxima</button>
        </div>
    )
}

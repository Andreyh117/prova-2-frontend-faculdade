const DEFAULT_LIMIT = 10
const MAX_LIMIT = 50

/** Lê ?page= e ?limit= da query, com padrão e teto */
export function parsePagination(query = {}) {
    const page = Math.max(Number(query.page) || 1, 1)
    const requestedLimit = Number(query.limit) || DEFAULT_LIMIT
    const limit = Math.min(Math.max(requestedLimit, 1), MAX_LIMIT)

    return { page, limit, offset: (page - 1) * limit }
}

/** Monta o formato paginado da prova: { page, limit, total, next, data } */
export function toPaginated({ page, limit }, total, data) {
    const next = (page * limit < total) ? page + 1 : null

    return { page, limit, total, next, data }
}

// Um tipo por entidade, com o que a API realmente devolve (nunca a senha)

export type User = {
    id: number
    name: string
    email: string
    picture: string | null
    created_at: string
    updated_at: string
}

export type Address = {
    id: number
    id_user: number
    name: string
    district: string
    city: string
    created_at: string
    updated_at: string
}

export type Course = {
    id: number
    name: string
    professor: string
    created_at: string
    updated_at: string
}

type Timestamps = "created_at" | "updated_at"

// Tipos derivados dos Models (nunca reescritos à mão)
export type UserCreate = Pick<User, "name" | "email"> & { password: string }
export type UserUpdate = Partial<Pick<User, "name" | "email">>
export type LoginBody = Pick<UserCreate, "email" | "password">

export type AddressCreate = Omit<Address, "id" | "id_user" | Timestamps>
export type AddressUpdate = Partial<AddressCreate>

export type CourseCreate = Omit<Course, "id" | Timestamps>
export type CourseUpdate = Partial<CourseCreate>

// Formato paginado da API: next é a próxima página ou null quando acabou
export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}

export type LoginResponse = {
    token: string
    expiresIn: number
}

export type CacheStatus = "HIT" | "MISS"

export type ApiError = {
    error: string
}

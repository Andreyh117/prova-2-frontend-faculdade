// O token vive SÓ no cookie auth_token (nunca em localStorage, sessionStorage ou variável global)
const AUTH_COOKIE = "auth_token"

export const saveAuthCookie = (token: string, maxAgeSeconds: number): void => {
    document.cookie = `${AUTH_COOKIE}=${token}; path=/; max-age=${maxAgeSeconds}; SameSite=Strict`
}

export const clearAuthCookie = (): void => {
    document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0; SameSite=Strict`
}

export const hasAuthCookie = (): boolean =>
    document.cookie.split(";").some((part) => part.trim().startsWith(`${AUTH_COOKIE}=`))

export const goToLogin = (): void => {
    window.location.href = "/login"
}

import axios from "axios"
import { clearAuthCookie, goToLogin } from "../utils/authCookie"

// Um único cliente: a API está atrás do Nginx em /api, e o navegador manda o cookie sozinho
const clientApi = axios.create({
    baseURL: "/api",
    withCredentials: true
})

// Todo 401 apaga o cookie e volta ao login (menos na própria tela de login, que mostra o erro)
clientApi.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        const isUnauthorized = axios.isAxiosError(error) && error.response?.status === 401
        const isLoginPage = window.location.pathname.startsWith("/login")

        if (isUnauthorized && !isLoginPage) {
            clearAuthCookie()
            goToLogin()
        }

        return Promise.reject(error)
    }
)

export default clientApi

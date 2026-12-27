import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
export const API_ORIGIN = baseURL.replace(/\/api\/?$/, "")

export const resolveAssetUrl = (url) => {
    if (!url) return ""
    if (/^https?:\/\//i.test(url) || url.startsWith("data:")) return url
    if (url.startsWith("/")) return `${API_ORIGIN}${url}`
    return url
}

const api = axios.create({
    baseURL: baseURL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
})

api.interceptors.request.use((req) => {
    const token = localStorage.getItem("token");

    if (token) {
        req.headers.Authorization = `Bearer ${token}`
    }
    if (req.data instanceof FormData) {
        delete req.headers['Content-Type']
    }
    return req;
})

api.interceptors.response.use(
    (res) => res,
    (err) => {
        const url = err.config?.url || ""
        const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/signup") || url.includes("/auth/reset-password")
        if (err.response?.status === 401 && !isAuthEndpoint && localStorage.getItem("token")) {
            window.dispatchEvent(new CustomEvent("auth:unauthorized"))
        }
        return Promise.reject(err)
    }
)

export default api;
import axios, { AxiosHeaders } from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL

export const apiClient = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
})

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
        if (!config.headers) {
            config.headers = new AxiosHeaders()
        }

        if (config.headers instanceof AxiosHeaders) {
            config.headers.set('Authorization', `Bearer ${token}`)
        } else {
            ; (config.headers as Record<string, string>)['Authorization'] = `Bearer ${token}`
        }
    }
    return config
})

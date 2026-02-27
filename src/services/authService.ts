import type { AuthUser } from './types'
import { apiClient } from '../api/axiosConfig'

export type LoginResponse = {
    token: string
    user: AuthUser
}

export async function login(email: string, password: string): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', {
        email,
        password,
    })
    return response.data
}

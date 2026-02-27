import type { ReactNode } from 'react'
import { createContext, useContext, useMemo, useState } from 'react'
import type { AuthUser } from '../services/types'
import * as authService from '../services/authService'

type AuthState = {
    token: string
    user: AuthUser
}

type AuthContextValue = {
    state: AuthState | null
    login: (email: string, password: string) => Promise<void>
    logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const STORAGE_KEY = 'auth_state'

function loadStoredState(): AuthState | null {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    try {
        const parsed: unknown = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object') return null

        const maybe = parsed as Partial<AuthState>
        if (!maybe.token || !maybe.user) return null
        return maybe as AuthState
    } catch {
        return null
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState | null>(() => loadStoredState())

    const value = useMemo<AuthContextValue>(() => {
        return {
            state,
            login: async (email: string, password: string) => {
                const result = await authService.login(email, password)
                const nextState: AuthState = { token: result.token, user: result.user }
                localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState))
                localStorage.setItem('auth_token', result.token)
                setState(nextState)
            },
            logout: () => {
                localStorage.removeItem(STORAGE_KEY)
                localStorage.removeItem('auth_token')
                setState(null)
            },
        }
    }, [state])

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used within AuthProvider')
    return ctx
}

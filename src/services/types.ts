export type Role = 'MANAGER' | 'GUARD' | 'SUBSCRIBER'

export type AuthUser = {
    id: string
    name: string
    email: string
    role: Role
    phoneNumber: string
}

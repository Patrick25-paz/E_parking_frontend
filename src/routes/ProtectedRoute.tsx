import { Navigate, Outlet } from 'react-router-dom'
import type { Role } from '../services/types'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ allowedRoles }: { allowedRoles: Role[] }) {
    const { state } = useAuth()

    if (!state) return <Navigate to="/login" replace />
    if (!allowedRoles.includes(state.user.role)) return <Navigate to="/" replace />

    return <Outlet />
}

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { LoginPage } from './pages/login/LoginPage'
import { ManagerDashboardPage } from './pages/manager/ManagerDashboardPage'
import { ManagerReportsPage } from './pages/manager/ManagerReportsPage'
import { ManagerSubscribersPage } from './pages/manager/ManagerSubscribersPage'
import { ManagerCreateSubscriberPage } from './pages/manager/ManagerCreateSubscriberPage'
import { GuardDashboardPage } from './pages/guard/GuardDashboardPage'
import { SubscriberDashboardPage } from './pages/subscriber/SubscriberDashboardPage'
import { useAuth } from './context/AuthContext'
import { AppShellLayout } from './components/layout/AppShellLayout'

function HomeRedirect() {
  const { state } = useAuth()
  if (!state) return <Navigate to="/login" replace />

  if (state.user.role === 'MANAGER') return <Navigate to="/manager" replace />
  if (state.user.role === 'GUARD') return <Navigate to="/guard" replace />
  return <Navigate to="/subscriber" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute allowedRoles={["MANAGER"]} />}>
          <Route path="/manager" element={<AppShellLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ManagerDashboardPage />} />
            <Route path="subscribers" element={<ManagerSubscribersPage />} />
            <Route path="subscribers/new" element={<ManagerCreateSubscriberPage />} />
            <Route path="reports" element={<ManagerReportsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["GUARD"]} />}>
          <Route path="/guard" element={<AppShellLayout />}>
            <Route index element={<GuardDashboardPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["SUBSCRIBER"]} />}>
          <Route path="/subscriber" element={<AppShellLayout />}>
            <Route index element={<SubscriberDashboardPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}


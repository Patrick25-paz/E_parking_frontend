import { NavLink, Outlet } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useTranslation } from 'react-i18next'

function SidebarLink({ to, label }: { to: string; label: string }) {
    return (
        <NavLink
            to={to}
            end
            className={({ isActive }) =>
                [
                    'block rounded-md px-3 py-2 text-sm font-medium',
                    isActive ? 'bg-gray-200 text-gray-900' : 'text-gray-700 hover:bg-gray-100',
                ].join(' ')
            }
        >
            {label}
        </NavLink>
    )
}

export function ManagerLayout() {
    const { state, logout } = useAuth()
    const { t } = useTranslation()

    return (
        <div className="min-h-full">
            <header className="border-b bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
                    <div>
                        <div className="text-lg font-semibold">Manager</div>
                        {state ? <div className="text-sm text-gray-600">{state.user.email}</div> : null}
                    </div>
                    <Button label={t('auth.logout')} variant="secondary" onClick={logout} />
                </div>
            </header>

            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
                <aside className="rounded-lg border border-gray-200 bg-white p-3">
                    <nav className="space-y-1">
                        <SidebarLink to="/manager/dashboard" label={t('nav.dashboard')} />
                        <SidebarLink to="/manager/subscribers" label={t('nav.subscribers')} />
                        <SidebarLink to="/manager/subscribers/new" label={t('nav.addSubscriber')} />
                        <SidebarLink to="/manager/reports" label={t('nav.reports')} />
                    </nav>
                </aside>

                <main className="min-w-0">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

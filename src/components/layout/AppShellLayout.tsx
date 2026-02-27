import { useMemo, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Button } from '../ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useTranslation } from 'react-i18next'
import { getAppLanguage, setAppLanguage } from '../../i18n'

type NavItem = { to: string; label: string; icon: string }

function SidebarLink({ to, label, icon, onNavigate }: { to: string; label: string; icon: string; onNavigate: () => void }) {
    return (
        <NavLink
            to={to}
            end
            onClick={onNavigate}
            className={({ isActive }) =>
                [
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                    isActive
                        ? 'border-l-4 border-brand-400 bg-brand-900/60 pl-2 text-white shadow-sm'
                        : 'text-slate-400 hover:bg-slate-700/60 hover:text-white',
                ].join(' ')
            }
        >
            <span className="text-base">{icon}</span>
            {label}
        </NavLink>
    )
}

export function AppShellLayout() {
    const { state, logout } = useAuth()
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const { t, i18n } = useTranslation()

    const currentLanguage = getAppLanguage()

    const items: NavItem[] = useMemo(() => {
        if (!state) return []
        if (state.user.role === 'MANAGER') {
            return [
                { to: '/manager/dashboard', label: t('nav.dashboard'), icon: '📊' },
                { to: '/manager/subscribers', label: t('nav.subscribers'), icon: '👥' },
                { to: '/manager/subscribers/new', label: t('nav.addSubscriber'), icon: '➕' },
                { to: '/manager/reports', label: t('nav.reports'), icon: '📋' },
            ]
        }
        if (state.user.role === 'GUARD') {
            return [{ to: '/guard', label: t('nav.dashboard'), icon: '🛡️' }]
        }
        return [{ to: '/subscriber', label: t('nav.dashboard'), icon: '🏠' }]
    }, [state, i18n.language, t])

    function closeSidebar() { setSidebarOpen(false) }

    const roleColors: Record<string, string> = {
        MANAGER: 'bg-brand-700 text-brand-100',
        GUARD: 'bg-emerald-700 text-emerald-100',
        SUBSCRIBER: 'bg-violet-700 text-violet-100',
    }
    const roleBadge = state ? (roleColors[state.user.role] ?? 'bg-slate-700 text-slate-100') : ''

    return (
        <div className="min-h-full bg-slate-100">
            {/* ── Top Header ─────────────────────────────────── */}
            <header className="sticky top-0 z-30 border-b border-slate-800 bg-brand-900 shadow-lg">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
                    <div className="flex items-center gap-3">
                        {/* Mobile menu toggle */}
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 md:hidden"
                            aria-label="Toggle menu"
                            onClick={() => setSidebarOpen((v) => !v)}
                        >
                            <span className="text-base">☰</span>
                        </button>

                        {/* Logo */}
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-lg shadow">
                                🅿️
                            </div>
                            <div>
                                <div className="text-base font-bold leading-none text-white">{t('app.name')}</div>
                                <div className="text-xs font-medium text-brand-300">{t('app.tagline')}</div>
                            </div>
                        </div>
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-3">
                        <Button
                            label={currentLanguage === 'rw' ? 'EN' : 'RW'}
                            variant="secondary"
                            onClick={() => setAppLanguage(currentLanguage === 'rw' ? 'en' : 'rw')}
                        />
                        {state ? (
                            <div className="hidden flex-col items-end sm:flex">
                                <span className="text-xs font-medium text-white">{state.user.email}</span>
                                <span className={`mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${roleBadge}`}>
                                    {state.user.role}
                                </span>
                            </div>
                        ) : null}
                        <Button label={t('auth.logout')} variant="secondary" onClick={logout} />
                    </div>
                </div>
            </header>

            {/* ── Mobile overlay ─────────────────────────────── */}
            {sidebarOpen ? (
                <div
                    className="fixed inset-0 z-40 bg-brand-950/60 backdrop-blur-sm md:hidden"
                    aria-hidden="true"
                    onClick={closeSidebar}
                />
            ) : null}

            {/* ── Body ───────────────────────────────────────── */}
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-[240px_1fr]">
                {/* Sidebar */}
                <aside
                    className={[
                        'z-50 rounded-xl bg-brand-900 py-4 px-3 shadow-lg',
                        'md:static md:block md:self-start md:sticky md:top-[72px]',
                        sidebarOpen ? 'fixed left-4 right-4 top-[70px] block' : 'hidden',
                    ].join(' ')}
                >
                    <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                        {t('nav.navigation')}
                    </p>
                    <nav className="space-y-1">
                        {items.map((i) => (
                            <SidebarLink key={i.to} to={i.to} label={i.label} icon={i.icon} onNavigate={closeSidebar} />
                        ))}
                    </nav>
                </aside>

                {/* Main content */}
                <main className="min-w-0 animate-fade-in">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

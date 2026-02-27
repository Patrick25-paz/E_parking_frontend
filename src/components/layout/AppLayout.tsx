import { useAuth } from '../../context/AuthContext'
import { Button } from '../ui/Button'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

export function AppLayout({ title, children }: { title: string; children: ReactNode }) {
    const { state, logout } = useAuth()
    const { t } = useTranslation()

    return (
        <div className="min-h-full">
            <header className="border-b bg-white">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
                    <div>
                        <div className="text-lg font-semibold">{title}</div>
                        {state ? <div className="text-sm text-gray-600">{state.user.role}</div> : null}
                    </div>
                    <Button label={t('auth.logout')} variant="secondary" onClick={logout} />
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        </div>
    )
}

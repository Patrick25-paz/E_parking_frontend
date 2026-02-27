import type { FormEvent } from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useTranslation } from 'react-i18next'
import { getAppLanguage, setAppLanguage } from '../../i18n'

export function LoginPage() {
    const { login, state } = useAuth()
    const navigate = useNavigate()
    const { t } = useTranslation()

    const currentLanguage = getAppLanguage()

    const [email, setEmail] = useState(state?.user.email ?? '')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    async function onSubmit(e: FormEvent) {
        e.preventDefault()
        setError(null)
        setLoading(true)
        try {
            await login(email, password)
            navigate('/', { replace: true })
        } catch (err) {
            const message = err instanceof Error ? err.message : t('auth.loginFailed')
            setError(message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div
            className="flex min-h-full items-center justify-center px-4 py-12"
            style={{
                background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 40%, #1d4ed8 70%, #0f172a 100%)',
                backgroundSize: '300% 300%',
                animation: 'gradient-x 8s ease infinite',
            }}
        >
            {/* Decorative blobs */}
            <div
                className="pointer-events-none absolute left-1/4 top-1/4 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-3xl"
                style={{ background: 'radial-gradient(circle, #3b82f6, transparent)' }}
            />
            <div
                className="pointer-events-none absolute right-1/4 bottom-1/4 h-72 w-72 translate-x-1/2 translate-y-1/2 rounded-full opacity-20 blur-3xl"
                style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }}
            />

            {/* Card */}
            <div className="relative w-full max-w-md animate-fade-in rounded-2xl border border-white/10 bg-white/10 p-8 shadow-2xl backdrop-blur-xl">
                <div className="absolute right-3 top-3">
                    <Button
                        label={currentLanguage === 'rw' ? 'EN' : 'RW'}
                        variant="secondary"
                        onClick={() => setAppLanguage(currentLanguage === 'rw' ? 'en' : 'rw')}
                    />
                </div>
                {/* Logo */}
                <div className="mb-6 flex flex-col items-center gap-2 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-3xl shadow-lg">
                        🅿️
                    </div>
                    <div>
                        <h1 className="text-2xl font-extrabold tracking-tight text-white">{t('app.name')}</h1>
                        <p className="text-sm font-medium text-brand-200">{t('app.taglineLogin')}</p>
                    </div>
                </div>

                <p className="mb-6 text-center text-sm text-slate-300">{t('auth.signInToContinue')}</p>

                <form className="space-y-5" onSubmit={onSubmit}>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                            {t('auth.emailAddress')}
                        </label>
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-brand-400 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                            placeholder="manager@eparking.test"
                            type="email"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                            {t('auth.password')}
                        </label>
                        <input
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-brand-400 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                            placeholder="••••••••"
                            type="password"
                            required
                        />
                    </div>

                    {error ? (
                        <div className="flex items-center gap-2 rounded-lg border border-red-400/30 bg-red-500/20 px-4 py-3 text-sm text-red-200">
                            <span>⛔</span>
                            <span>{error}</span>
                        </div>
                    ) : null}

                    <Button label={loading ? t('auth.signingIn') : t('auth.signIn')} type="submit" disabled={loading} />
                </form>
            </div>
        </div>
    )
}

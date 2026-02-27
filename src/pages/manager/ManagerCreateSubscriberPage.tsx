import type { FormEvent } from 'react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import * as managerService from '../../services/managerService'
import { useTranslation } from 'react-i18next'

function toIsoDateTimeLocal(date: Date) {
    const pad = (n: number) => String(n).padStart(2, '0')
    const yyyy = date.getFullYear()
    const mm = pad(date.getMonth() + 1)
    const dd = pad(date.getDate())
    const hh = pad(date.getHours())
    const mi = pad(date.getMinutes())
    const ss = pad(date.getSeconds())
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}`
}

const inputCls =
    'mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition'

const labelCls = 'block text-xs font-semibold uppercase tracking-wider text-slate-500'

export function ManagerCreateSubscriberPage() {
    const navigate = useNavigate()
    const { t } = useTranslation()

    const defaults = useMemo(() => {
        const start = new Date()
        const end = new Date(start)
        end.setDate(end.getDate() + 30)
        return { start, end }
    }, [])

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')
    const [plateNumber, setPlateNumber] = useState('')
    const [password, setPassword] = useState('Subscriber@123')
    const [subscriptionStart, setSubscriptionStart] = useState(toIsoDateTimeLocal(defaults.start))
    const [subscriptionEnd, setSubscriptionEnd] = useState(toIsoDateTimeLocal(defaults.end))
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onSubmit(e: FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError(null)
        try {
            await managerService.createMonthlySubscriber({
                name,
                email,
                phoneNumber,
                plateNumber,
                password,
                subscriptionStart: new Date(subscriptionStart).toISOString(),
                subscriptionEnd: new Date(subscriptionEnd).toISOString(),
            })
            navigate('/manager/subscribers', { replace: true })
        } catch (err) {
            const message = err instanceof Error ? err.message : t('manager.createSubscriber.failedCreate')
            setError(message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-5">
            {/* Page header */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-800">{t('manager.createSubscriber.title')}</h1>
                    <p className="mt-1 text-sm text-slate-500">{t('manager.createSubscriber.subtitle')}</p>
                </div>
                <Button label={t('common.back')} variant="secondary" onClick={() => navigate('/manager/subscribers')} />
            </div>

            {/* Form card */}
            <form
                onSubmit={onSubmit}
                className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-card"
            >
                <h2 className="border-b border-slate-100 pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t('manager.createSubscriber.personalDetails')}
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label className={labelCls}>{t('manager.createSubscriber.fullName')}</label>
                        <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required />
                    </div>
                    <div>
                        <label className={labelCls}>{t('manager.createSubscriber.email')}</label>
                        <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} type="email" required />
                    </div>
                    <div>
                        <label className={labelCls}>{t('manager.createSubscriber.phoneNumber')}</label>
                        <input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className={inputCls} placeholder="+233…" required />
                    </div>
                    <div>
                        <label className={labelCls}>{t('manager.createSubscriber.licencePlate')}</label>
                        <input value={plateNumber} onChange={(e) => setPlateNumber(e.target.value)} className={`${inputCls} font-mono uppercase`} required />
                    </div>
                </div>

                <div>
                    <label className={labelCls}>{t('manager.createSubscriber.password')}</label>
                    <input value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} type="password" required minLength={6} />
                </div>

                <h2 className="border-b border-slate-100 pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t('manager.createSubscriber.subscriptionPeriod')}
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label className={labelCls}>{t('manager.createSubscriber.startDateTime')}</label>
                        <input
                            value={subscriptionStart}
                            onChange={(e) => setSubscriptionStart(e.target.value)}
                            className={inputCls}
                            type="datetime-local"
                            step={1}
                            required
                        />
                    </div>
                    <div>
                        <label className={labelCls}>{t('manager.createSubscriber.endDateTime')}</label>
                        <input
                            value={subscriptionEnd}
                            onChange={(e) => setSubscriptionEnd(e.target.value)}
                            className={inputCls}
                            type="datetime-local"
                            step={1}
                            required
                        />
                    </div>
                </div>

                {error ? (
                    <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <span>⛔</span> {error}
                    </div>
                ) : null}

                <div className="flex gap-3 pt-1">
                    <Button label={loading ? t('common.creating') : t('common.createSubscriber')} type="submit" disabled={loading} />
                    <Button label={t('common.cancel')} variant="secondary" onClick={() => navigate('/manager/subscribers')} />
                </div>
            </form>
        </div>
    )
}

import { useEffect, useState } from 'react'
import { StatCard } from '../../components/cards/StatCard'
import { Button } from '../../components/ui/Button'
import { StatusCard } from '../../components/cards/StatusCard'
import { useAuth } from '../../context/AuthContext'
import * as subscriberService from '../../services/subscriberService'
import type { SubscriberStatus } from '../../services/subscriberService'
import { useTranslation } from 'react-i18next'

export function SubscriberDashboardPage() {
    const { state } = useAuth()
    const { t } = useTranslation()

    const [status, setStatus] = useState<SubscriberStatus | null>(null)
    const [loading, setLoading] = useState(false)

    async function load() {
        if (!state) return
        const s = await subscriberService.getSubscriptionStatus(state.user.id)
        setStatus(s)
    }

    useEffect(() => {
        void load()
    }, [state])

    async function onRenew() {
        if (!state) return
        setLoading(true)
        try {
            await subscriberService.renewSubscription(state.user.id)
            await load()
        } finally {
            setLoading(false)
        }
    }

    const isActive = status?.status === 'ACTIVE'
    const remainingDays = status ? Number(status.remainingDays) : null

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800">{t('subscriber.dashboard.title')}</h1>
                <p className="mt-1 text-sm text-slate-500">
                    {state?.user.email ?? t('subscriber.dashboard.subtitleFallback')}
                </p>
            </div>

            {/* Stat cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title={t('subscriber.dashboard.status')}
                    value={status ? t(`status.${status.status}`, { defaultValue: status.status }) : '—'}
                    accent={isActive ? 'green' : 'rose'}
                    icon={isActive ? '✅' : '⛔'}
                />
                <StatCard
                    title={t('subscriber.dashboard.daysRemaining')}
                    value={status ? String(status.remainingDays) : '—'}
                    accent={remainingDays !== null && remainingDays <= 5 ? 'rose' : 'teal'}
                    icon="📅"
                />
                <StatCard
                    title={t('subscriber.dashboard.totalPaid')}
                    value={status ? String(status.totalPaid) : '—'}
                    accent="amber"
                    icon="💰"
                />
                <StatCard
                    title={t('subscriber.dashboard.plateNumber')}
                    value={status ? status.plateNumber : '—'}
                    accent="violet"
                    icon="🚗"
                />
            </div>

            {/* Status banner */}
            {status ? (
                isActive ? (
                    <StatusCard
                        title={t('subscriber.dashboard.activeTitle')}
                        description={t('subscriber.dashboard.activeDesc')}
                        variant="success"
                    />
                ) : (
                    <StatusCard
                        title={t('subscriber.dashboard.expiredTitle')}
                        description={t('subscriber.dashboard.expiredDesc')}
                        variant="danger"
                    />
                )
            ) : null}

            {/* Renew action */}
            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-card">
                <div className="flex-1">
                    <p className="font-semibold text-slate-800">{t('subscriber.dashboard.renewTitle')}</p>
                    <p className="mt-0.5 text-sm text-slate-500">{t('subscriber.dashboard.renewDesc')}</p>
                </div>
                <Button label={loading ? t('subscriber.dashboard.renewing') : t('subscriber.dashboard.renew')} onClick={onRenew} disabled={loading} />
            </div>
        </div>
    )
}

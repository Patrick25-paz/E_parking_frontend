import { useEffect, useState } from 'react'
import { StatCard } from '../../components/cards/StatCard'
import { StatusCard } from '../../components/cards/StatusCard'
import * as managerService from '../../services/managerService'
import type { ManagerDashboardSummary } from '../../services/managerService'
import { useTranslation } from 'react-i18next'

export function ManagerDashboardPage() {
    const [summary, setSummary] = useState<ManagerDashboardSummary | null>(null)
    const { t } = useTranslation()

    useEffect(() => {
        void (async () => {
            const data = await managerService.getDashboardSummary()
            setSummary(data)
        })()
    }, [])

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800">{t('manager.dashboard.title')}</h1>
                <p className="mt-1 text-sm text-slate-500">{t('manager.dashboard.subtitle')}</p>
            </div>

            {/* Stat cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title={t('manager.dashboard.totalSubscribers')}
                    value={summary ? String(summary.totalSubscribers) : '—'}
                    accent="blue"
                    icon="👥"
                />
                <StatCard
                    title={t('manager.dashboard.activeSubscribers')}
                    value={summary ? String(summary.activeSubscribers) : '—'}
                    accent="green"
                    icon="✅"
                />
                <StatCard
                    title={t('manager.dashboard.todayParking')}
                    value={summary ? String(summary.todayParkingCount) : '—'}
                    accent="violet"
                    icon="🚗"
                />
                <StatCard
                    title={t('manager.dashboard.todayRevenue')}
                    value={summary ? String(summary.todayRevenue) : '—'}
                    accent="amber"
                    icon="💰"
                />
            </div>

            {/* Alerts */}
            <div>
                {summary && summary.alerts.mismatchCount > 0 ? (
                    <StatusCard
                        title={t('manager.dashboard.attentionRequired')}
                        description={t('manager.dashboard.mismatchDetected', { count: summary.alerts.mismatchCount })}
                        variant="warning"
                    />
                ) : (
                    <StatusCard
                        title={t('manager.dashboard.allClear')}
                        description={t('manager.dashboard.noMismatches')}
                        variant="success"
                    />
                )}
            </div>
        </div>
    )
}

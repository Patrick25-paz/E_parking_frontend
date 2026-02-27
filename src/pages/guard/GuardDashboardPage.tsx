import { useEffect, useState } from 'react'
import { StatCard } from '../../components/cards/StatCard'
import { StatusCard } from '../../components/cards/StatusCard'
import { Button } from '../../components/ui/Button'
import * as guardService from '../../services/guardService'
import type { GuardCheckResult, InitiatePaymentResult } from '../../services/guardService'
import { useTranslation } from 'react-i18next'

type PaymentPhase =
    | 'idle'
    | 'initiating'
    | 'pending'
    | 'confirming'
    | 'success'
    | 'failed'

export function GuardDashboardPage() {
    const { t } = useTranslation()

    const [stats, setStats] = useState<{ todayCount: number; todayRevenue: number } | null>(null)
    const [query, setQuery] = useState('')
    const [result, setResult] = useState<GuardCheckResult | null>(null)
    const [loading, setLoading] = useState(false)

    // Payment form state
    const [payPhone, setPayPhone] = useState('')
    const [payAmount, setPayAmount] = useState('')
    const [payPhoneError, setPayPhoneError] = useState('')
    const [payAmountError, setPayAmountError] = useState('')
    const [paymentPhase, setPaymentPhase] = useState<PaymentPhase>('idle')
    const [initiated, setInitiated] = useState<InitiatePaymentResult | null>(null)
    const [payError, setPayError] = useState<string | null>(null)

    async function refreshStats() {
        const s = await guardService.getTodayStats()
        setStats(s)
    }

    useEffect(() => {
        void refreshStats()
    }, [])

    async function onCheck() {
        setLoading(true)
        setResult(null)
        setPaymentPhase('idle')
        setInitiated(null)
        setPayError(null)
        setPayPhone('')
        setPayAmount('')
        try {
            const r = await guardService.checkSubscriber(query.trim())
            setResult(r)
        } finally {
            setLoading(false)
        }
    }

    function validatePaymentForm() {
        let valid = true
        if (!payPhone.trim() || !/^\d{9,15}$/.test(payPhone.trim())) {
            setPayPhoneError('Enter a valid phone number (digits only, 9–15 characters)')
            valid = false
        } else {
            setPayPhoneError('')
        }
        const amt = Number(payAmount)
        if (!payAmount.trim() || isNaN(amt) || amt <= 0 || !Number.isInteger(amt)) {
            setPayAmountError('Enter a whole number amount greater than 0')
            valid = false
        } else {
            setPayAmountError('')
        }
        return valid
    }

    async function onInitiatePayment() {
        if (!validatePaymentForm()) return
        const plateNumber = query.trim() || 'UNKNOWN'
        setPaymentPhase('initiating')
        setPayError(null)
        try {
            const res = await guardService.initiateMomoPayment(
                plateNumber,
                payPhone.trim(),
                Number(payAmount)
            )
            setInitiated(res)
            setPaymentPhase('pending')
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to initiate payment'
            setPayError(msg)
            setPaymentPhase('idle')
        }
    }

    async function onConfirmPayment() {
        if (!initiated) return
        setPaymentPhase('confirming')
        setPayError(null)
        try {
            const res = await guardService.confirmMomoPayment(initiated.transactionId)
            if (res.status === 'SUCCESS') {
                setPaymentPhase('success')
                await refreshStats()
            } else if (res.status === 'FAILED') {
                setPaymentPhase('failed')
            } else {
                // Still PENDING — let guard try again
                setPaymentPhase('pending')
                setPayError('Payment still pending. Ask customer to approve on their phone, then confirm again.')
            }
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to confirm payment'
            setPayError(msg)
            setPaymentPhase('pending')
        }
    }

    const needsPayment =
        result?.status === 'NOT_FOUND' || result?.status === 'SUBSCRIPTION_INACTIVE'

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800">{t('guard.dashboard.title')}</h1>
                <p className="mt-1 text-sm text-slate-500">{t('guard.dashboard.subtitle')}</p>
            </div>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2">
                <StatCard title={t('guard.dashboard.entryCount')} value={stats ? String(stats.todayCount) : '—'} accent="violet" icon="🚗" />
                <StatCard title={t('guard.dashboard.revenue')} value={stats ? String(stats.todayRevenue) : '—'} accent="amber" icon="💰" />
            </div>

            {/* Search panel */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
                <p className="mb-1 text-sm font-semibold text-slate-700">{t('guard.dashboard.verifyTitle')}</p>
                <p className="mb-4 text-xs text-slate-400">{t('guard.dashboard.verifyHelp')}</p>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && query.trim() && !loading) void onCheck() }}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition"
                        placeholder={t('guard.dashboard.placeholder')}
                    />
                    <Button
                        label={loading ? t('guard.dashboard.checking') : t('guard.dashboard.check')}
                        onClick={onCheck}
                        disabled={loading || !query.trim()}
                    />
                </div>
            </div>

            {/* Results */}
            <div className="space-y-4">
                {result?.status === 'SUBSCRIPTION_ACTIVE' ? (
                    <StatusCard
                        title={t('guard.dashboard.subscriptionActive')}
                        description={`${result.subscriber.name}  •  ${result.subscriber.plateNumber}`}
                        variant="success"
                    />
                ) : null}

                {/* ── NOT FOUND / INACTIVE: show payment panel ── */}
                {needsPayment && (
                    <>
                        <StatusCard
                            title={
                                result?.status === 'NOT_FOUND'
                                    ? t('guard.dashboard.notFound')
                                    : t('guard.dashboard.inactive')
                            }
                            description={
                                result?.status === 'NOT_FOUND'
                                    ? t('guard.dashboard.notFoundDesc')
                                    : t('guard.dashboard.inactiveDesc')
                            }
                            variant="danger"
                        />

                        {/* Payment Panel */}
                        {paymentPhase === 'idle' || paymentPhase === 'initiating' ? (
                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
                                <p className="text-sm font-semibold text-slate-700">
                                    💳 Process Payment via MoMo
                                </p>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    {/* Phone number */}
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-600">
                                            Phone Number (e.g. 250700000000)
                                        </label>
                                        <input
                                            type="tel"
                                            value={payPhone}
                                            onChange={(e) => { setPayPhone(e.target.value); setPayPhoneError('') }}
                                            placeholder="250700000000"
                                            disabled={paymentPhase === 'initiating'}
                                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition disabled:opacity-60"
                                        />
                                        {payPhoneError && (
                                            <p className="mt-1 text-xs text-red-500">{payPhoneError}</p>
                                        )}
                                    </div>

                                    {/* Amount */}
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-600">
                                            Amount (RWF)
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            value={payAmount}
                                            onChange={(e) => { setPayAmount(e.target.value); setPayAmountError('') }}
                                            placeholder="500"
                                            disabled={paymentPhase === 'initiating'}
                                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition disabled:opacity-60"
                                        />
                                        {payAmountError && (
                                            <p className="mt-1 text-xs text-red-500">{payAmountError}</p>
                                        )}
                                    </div>
                                </div>

                                {payError && (
                                    <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{payError}</p>
                                )}

                                <Button
                                    label={paymentPhase === 'initiating' ? 'Sending request…' : 'Initiate Payment'}
                                    onClick={onInitiatePayment}
                                    disabled={paymentPhase === 'initiating'}
                                />
                            </div>
                        ) : null}

                        {/* PENDING state */}
                        {(paymentPhase === 'pending' || paymentPhase === 'confirming') ? (
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xl">⏳</span>
                                    <div>
                                        <p className="text-sm font-semibold text-amber-800">
                                            Payment Pending
                                        </p>
                                        <p className="text-xs text-amber-700">
                                            A push notification was sent to <strong>{payPhone}</strong>. Ask the customer to approve the payment on their phone, then click &quot;Confirm&quot;.
                                        </p>
                                    </div>
                                </div>

                                {payError && (
                                    <p className="rounded-lg bg-amber-100 px-3 py-2 text-xs text-amber-800">{payError}</p>
                                )}

                                <Button
                                    label={paymentPhase === 'confirming' ? 'Checking status…' : 'Confirm Payment'}
                                    onClick={onConfirmPayment}
                                    disabled={paymentPhase === 'confirming'}
                                />
                            </div>
                        ) : null}
                    </>
                )}

                {/* SUCCESS */}
                {paymentPhase === 'success' ? (
                    <StatusCard
                        title="Payment Successful"
                        description={`RWF ${payAmount} collected from ${payPhone} — transaction recorded.`}
                        variant="success"
                    />
                ) : null}

                {/* FAILED */}
                {paymentPhase === 'failed' ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5 space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xl">❌</span>
                            <div>
                                <p className="text-sm font-semibold text-red-800">Payment Failed</p>
                                <p className="text-xs text-red-700">
                                    The customer declined or the payment failed. You can try again.
                                </p>
                            </div>
                        </div>
                        <Button
                            label="Try Again"
                            onClick={() => {
                                setPaymentPhase('idle')
                                setInitiated(null)
                                setPayError(null)
                            }}
                        />
                    </div>
                ) : null}
            </div>
        </div>
    )
}

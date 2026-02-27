import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import * as managerService from '../../services/managerService'
import type { ManagerSubscriberListItem, RenewalInitiateResult } from '../../services/managerService'
import { useTranslation } from 'react-i18next'

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Returns today's date as YYYY-MM-DD for a date input default */
function today() {
    return new Date().toISOString().slice(0, 10)
}

/** Returns date one month from today as YYYY-MM-DD */
function oneMonthFromToday() {
    const d = new Date()
    d.setMonth(d.getMonth() + 1)
    return d.toISOString().slice(0, 10)
}

function toIso(dateStr: string): string {
    return new Date(dateStr).toISOString()
}

// ── Status badge ──────────────────────────────────────────────────────────────

const statusClasses: Record<string, string> = {
    ACTIVE: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    EXPIRED: 'bg-amber-100  text-amber-700  border border-amber-200',
    INACTIVE: 'bg-slate-100  text-slate-600  border border-slate-200',
}

function StatusBadge({ status }: { status: string }) {
    const { t } = useTranslation()
    const classes = statusClasses[status] ?? 'bg-slate-100 text-slate-600 border border-slate-200'
    const label = t(`status.${status}`, { defaultValue: status })
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${classes}`}>
            {label}
        </span>
    )
}

// ── Renewal modal ─────────────────────────────────────────────────────────────

type RenewalPhase = 'form' | 'initiating' | 'pending' | 'confirming' | 'success' | 'failed'

function RenewalModal({
    subscriber,
    onClose,
    onSuccess,
}: {
    subscriber: ManagerSubscriberListItem
    onClose: () => void
    onSuccess: () => void
}) {
    const [phone, setPhone] = useState(subscriber.phoneNumber)
    const [amount, setAmount] = useState('')
    const [startDate, setStartDate] = useState(today())
    const [endDate, setEndDate] = useState(oneMonthFromToday())

    const [phoneErr, setPhoneErr] = useState('')
    const [amountErr, setAmountErr] = useState('')
    const [dateErr, setDateErr] = useState('')

    const [phase, setPhase] = useState<RenewalPhase>('form')
    const [initiated, setInitiated] = useState<RenewalInitiateResult | null>(null)
    const [apiError, setApiError] = useState<string | null>(null)

    function validate() {
        let ok = true
        if (!phone.trim() || !/^\d{9,15}$/.test(phone.trim())) {
            setPhoneErr('Digits only, 9–15 characters'); ok = false
        } else setPhoneErr('')

        const amt = Number(amount)
        if (!amount.trim() || isNaN(amt) || amt <= 0 || !Number.isInteger(amt)) {
            setAmountErr('Enter a whole number > 0'); ok = false
        } else setAmountErr('')

        if (!startDate || !endDate || new Date(endDate) <= new Date(startDate)) {
            setDateErr('End date must be after start date'); ok = false
        } else setDateErr('')

        return ok
    }

    async function onInitiate() {
        if (!validate()) return
        setPhase('initiating'); setApiError(null)
        try {
            const res = await managerService.initiateRenewalPayment(
                subscriber.plateNumber, phone.trim(), Number(amount)
            )
            setInitiated(res)
            setPhase('pending')
        } catch (err) {
            setApiError(err instanceof Error ? err.message : 'Failed to send payment request')
            setPhase('form')
        }
    }

    async function onConfirm() {
        if (!initiated || !subscriber.subscriberProfileId) return
        setPhase('confirming'); setApiError(null)
        try {
            const res = await managerService.confirmRenewal({
                transactionId: initiated.transactionId,
                subscriberProfileId: subscriber.subscriberProfileId,
                startDate: toIso(startDate),
                endDate: toIso(endDate),
            })
            if (res.status === 'SUCCESS') {
                setPhase('success')
                onSuccess()
            } else if (res.status === 'FAILED') {
                setPhase('failed')
            } else {
                setPhase('pending')
                setApiError('Still pending — ask customer to approve on their phone, then confirm again.')
            }
        } catch (err) {
            setApiError(err instanceof Error ? err.message : 'Failed to confirm payment')
            setPhase('pending')
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
            onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <div>
                        <h2 className="text-base font-bold text-slate-800">🔄 Renew Subscription</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {subscriber.name} &bull; <span className="font-mono">{subscriber.plateNumber}</span>
                        </p>
                    </div>
                    <button onClick={onClose} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 transition">✕</button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-4">

                    {/* ── FORM ── */}
                    {(phase === 'form' || phase === 'initiating') && (
                        <>
                            {/* Phone */}
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-600">MoMo Phone Number</label>
                                <input type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setPhoneErr('') }}
                                    placeholder="250700000000" disabled={phase === 'initiating'}
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition disabled:opacity-60" />
                                {phoneErr && <p className="mt-1 text-xs text-red-500">{phoneErr}</p>}
                            </div>

                            {/* Amount */}
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-600">Amount (RWF)</label>
                                <input type="number" min={1} value={amount} onChange={(e) => { setAmount(e.target.value); setAmountErr('') }}
                                    placeholder="e.g. 5000" disabled={phase === 'initiating'}
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition disabled:opacity-60" />
                                {amountErr && <p className="mt-1 text-xs text-red-500">{amountErr}</p>}
                            </div>

                            {/* New subscription period */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-600">New Start Date</label>
                                    <input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setDateErr('') }}
                                        disabled={phase === 'initiating'}
                                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition disabled:opacity-60" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-600">New End Date</label>
                                    <input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setDateErr('') }}
                                        disabled={phase === 'initiating'}
                                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition disabled:opacity-60" />
                                </div>
                            </div>
                            {dateErr && <p className="text-xs text-red-500">{dateErr}</p>}

                            {apiError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{apiError}</p>}

                            <Button
                                label={phase === 'initiating' ? 'Sending request…' : 'Send Payment Request'}
                                onClick={onInitiate}
                                disabled={phase === 'initiating'}
                            />
                        </>
                    )}

                    {/* ── PENDING ── */}
                    {(phase === 'pending' || phase === 'confirming') && (
                        <div className="space-y-4">
                            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                <span className="text-2xl">⏳</span>
                                <div>
                                    <p className="text-sm font-semibold text-amber-800">Waiting for approval</p>
                                    <p className="text-xs text-amber-700 mt-1">
                                        Request sent to <strong>{phone}</strong>.<br />
                                        New period: <strong>{startDate}</strong> → <strong>{endDate}</strong>
                                    </p>
                                </div>
                            </div>
                            {apiError && <p className="rounded-lg bg-amber-100 px-3 py-2 text-xs text-amber-800">{apiError}</p>}
                            <Button
                                label={phase === 'confirming' ? 'Checking status…' : 'Confirm Payment'}
                                onClick={onConfirm}
                                disabled={phase === 'confirming'}
                            />
                        </div>
                    )}

                    {/* ── SUCCESS ── */}
                    {phase === 'success' && (
                        <div className="space-y-4">
                            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                                <span className="text-2xl">✅</span>
                                <div>
                                    <p className="text-sm font-semibold text-emerald-800">Subscription Renewed!</p>
                                    <p className="text-xs text-emerald-700 mt-1">
                                        RWF {Number(amount).toLocaleString()} collected. New subscription period recorded:
                                        <br /><strong>{startDate}</strong> → <strong>{endDate}</strong>
                                    </p>
                                </div>
                            </div>
                            <Button label="Close" onClick={onClose} />
                        </div>
                    )}

                    {/* ── FAILED ── */}
                    {phase === 'failed' && (
                        <div className="space-y-4">
                            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                                <span className="text-2xl">❌</span>
                                <div>
                                    <p className="text-sm font-semibold text-red-800">Payment Failed</p>
                                    <p className="text-xs text-red-700 mt-1">Customer declined or transaction could not complete.</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => { setPhase('form'); setApiError(null); setInitiated(null) }}
                                    className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition">
                                    Try Again
                                </button>
                                <button onClick={onClose}
                                    className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 transition">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export function ManagerSubscribersPage() {
    const navigate = useNavigate()
    const { t } = useTranslation()

    const [items, setItems] = useState<ManagerSubscriberListItem[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [renewTarget, setRenewTarget] = useState<ManagerSubscriberListItem | null>(null)

    async function loadSubscribers() {
        try {
            setError(null)
            const data = await managerService.listSubscribers()
            setItems(data)
        } catch (err) {
            const message = err instanceof Error ? err.message : t('manager.subscribers.failedLoad')
            setError(message)
            setItems([])
        }
    }

    useEffect(() => { void loadSubscribers() }, [])

    return (
        <>
            {renewTarget && (
                <RenewalModal
                    subscriber={renewTarget}
                    onClose={() => setRenewTarget(null)}
                    onSuccess={() => {
                        setRenewTarget(null)
                        void loadSubscribers()   // Refresh list so status updates immediately
                    }}
                />
            )}

            <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-800">{t('manager.subscribers.title')}</h1>
                        <p className="mt-1 text-sm text-slate-500">{t('manager.subscribers.subtitle')}</p>
                    </div>
                    <Button label={t('manager.subscribers.add')} onClick={() => navigate('/manager/subscribers/new')} />
                </div>

                {error ? (
                    <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <span>⛔</span> {error}
                    </div>
                ) : null}

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
                    <table className="w-full table-auto text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50">
                            <tr>
                                {[
                                    t('manager.subscribers.table.name'),
                                    t('manager.subscribers.table.phone'),
                                    t('manager.subscribers.table.licencePlate'),
                                    'Subscription Period',
                                    t('manager.subscribers.table.status'),
                                    'Actions',
                                ].map((h) => (
                                    <th key={h} className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items === null ? (
                                <tr>
                                    <td className="px-5 py-4 text-slate-400" colSpan={6}>
                                        <div className="flex items-center gap-2">
                                            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand-400 border-t-transparent" />
                                            {t('common.loading')}
                                        </div>
                                    </td>
                                </tr>
                            ) : items.length === 0 ? (
                                <tr>
                                    <td className="px-5 py-6 text-center text-slate-400" colSpan={6}>
                                        {t('manager.subscribers.noSubscribers')}
                                    </td>
                                </tr>
                            ) : (
                                items.map((s, idx) => (
                                    <tr key={s.userId} className={`transition hover:bg-brand-50 ${idx % 2 === 1 ? 'bg-slate-50/50' : ''}`}>
                                        <td className="px-5 py-3.5 font-medium text-slate-800">{s.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{s.phoneNumber}</td>
                                        <td className="px-5 py-3.5">
                                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                                                {s.plateNumber}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums">
                                            {new Date(s.subscriptionStart).toLocaleDateString()} → {new Date(s.subscriptionEnd).toLocaleDateString()}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <StatusBadge status={s.status} />
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {s.status === 'EXPIRED' && (
                                                <button
                                                    onClick={() => setRenewTarget(s)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 transition"
                                                >
                                                    🔄 Renew
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}

import { useEffect, useMemo, useState } from 'react'
import * as managerService from '../../services/managerService'
import type { CompletedPaymentItem } from '../../services/managerService'
import { useTranslation } from 'react-i18next'

// ── Constants ────────────────────────────────────────────────────────────────

const START_YEAR = 2026

const MONTH_KEYS = [
    { value: 1, key: 'months.january' },
    { value: 2, key: 'months.february' },
    { value: 3, key: 'months.march' },
    { value: 4, key: 'months.april' },
    { value: 5, key: 'months.may' },
    { value: 6, key: 'months.june' },
    { value: 7, key: 'months.july' },
    { value: 8, key: 'months.august' },
    { value: 9, key: 'months.september' },
    { value: 10, key: 'months.october' },
    { value: 11, key: 'months.november' },
    { value: 12, key: 'months.december' },
] as const

function buildYearOptions(): number[] {
    const current = new Date().getFullYear()
    const years: number[] = []
    for (let y = START_YEAR; y <= current; y++) years.push(y)
    return years
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDateTime(value: string, locale?: string) {
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return value
    return d.toLocaleString(locale, {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    })
}

function formatAmount(amount: number) {
    return `RWF ${amount.toLocaleString()}`
}

const selectCls =
    'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition cursor-pointer'

// ── Main Component ────────────────────────────────────────────────────────────

export function ManagerReportsPage() {
    const { t, i18n } = useTranslation()

    const currentYear = new Date().getFullYear()
    const currentMonth = new Date().getMonth() + 1

    const [selectedYear, setSelectedYear] = useState<number>(currentYear)
    const [selectedMonth, setSelectedMonth] = useState<number | null>(currentMonth)

    const [report, setReport] = useState<{ summary: { totalTransactions: number; totalAmount: number }; items: CompletedPaymentItem[] } | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState('')

    const yearOptions = useMemo(buildYearOptions, [])
    const months = useMemo(
        () => MONTH_KEYS.map((m) => ({ value: m.value, label: t(m.key) })),
        [i18n.language, t]
    )

    // ── Fetch ──────────────────────────────────────────────────────────────
    useEffect(() => {
        let cancelled = false
        void (async () => {
            setLoading(true)
            setError(null)
            try {
                const data = await managerService.getCompletedPaymentsReport(selectedYear, selectedMonth)
                if (!cancelled) setReport(data)
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : 'Failed to load report')
                    setReport(null)
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        })()
        return () => { cancelled = true }
    }, [selectedYear, selectedMonth])

    // ── Client-side search ────────────────────────────────────────────────
    const filtered = useMemo(() => {
        const items = report?.items ?? []
        const q = search.trim().toLowerCase()
        if (!q) return items
        return items.filter(
            (p) =>
                p.plateNumber.toLowerCase().includes(q) ||
                (p.phoneNumber ?? '').toLowerCase().includes(q) ||
                (p.customerName ?? '').toLowerCase().includes(q)
        )
    }, [report, search])

    const periodLabel = useMemo(() => {
        const monthName = selectedMonth !== null
            ? months.find((m) => m.value === selectedMonth)?.label ?? ''
            : t('common.allMonths')
        return `${monthName} ${selectedYear}`
    }, [months, selectedYear, selectedMonth, t])

    const summary = report?.summary

    // ── Render ─────────────────────────────────────────────────────────────
    return (
        <div className="space-y-5">

            {/* ── Page header ─────────────────────────────────────────── */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                    Completed Payments Report
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    MoMo transactions marked as{' '}
                    <span className="font-semibold text-emerald-600">SUCCESS</span> for{' '}
                    <span className="font-semibold text-slate-700">{periodLabel}</span>
                </p>
            </div>

            {/* ── Filters bar ─────────────────────────────────────────── */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-card">
                {/* Year */}
                <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t('common.year')}</label>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className={selectCls}
                    >
                        {yearOptions.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>

                {/* Month */}
                <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t('common.month')}</label>
                    <select
                        value={selectedMonth ?? ''}
                        onChange={(e) => setSelectedMonth(e.target.value === '' ? null : Number(e.target.value))}
                        className={selectCls}
                    >
                        <option value="">{t('common.allMonths')}</option>
                        {months.map((m) => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>
                </div>

                {/* Search */}
                <div className="ml-auto flex items-center gap-2">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search plate, phone, ref…"
                        className="w-56 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition"
                    />
                </div>
            </div>

            {/* ── Error ───────────────────────────────────────────────── */}
            {error ? (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <span>⛔</span> {error}
                </div>
            ) : null}

            {/* ── Summary chips ────────────────────────────────────────── */}
            {summary && !loading ? (
                <div className="flex flex-wrap gap-3">
                    {[
                        {
                            label: 'Total Payments',
                            value: summary.totalTransactions,
                            color: 'bg-brand-50 text-brand-700 border-brand-200',
                            icon: '🧾',
                        },
                        {
                            label: 'Total Collected',
                            value: formatAmount(summary.totalAmount),
                            color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                            icon: '💰',
                        },
                    ].map((chip) => (
                        <div
                            key={chip.label}
                            className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold ${chip.color}`}
                        >
                            <span>{chip.icon}</span>
                            <span className="text-sm font-bold">{chip.value}</span>
                            <span className="opacity-70">{chip.label}</span>
                        </div>
                    ))}
                </div>
            ) : null}

            {/* ── Table ───────────────────────────────────────────────── */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] table-auto text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50">
                            <tr>
                                {[
                                    '#',
                                    'Customer Name',
                                    'Plate Number',
                                    'Phone',
                                    'Amount',
                                    'Payment Date & Time',
                                    'Status',
                                ].map((h) => (
                                    <th
                                        key={h}
                                        className="px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500"
                                    >
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td className="px-4 py-6 text-center" colSpan={7}>
                                        <div className="flex items-center justify-center gap-2 text-slate-400">
                                            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand-400 border-t-transparent" />
                                            {t('common.loading')}
                                        </div>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td className="px-4 py-10 text-center" colSpan={7}>
                                        <div className="flex flex-col items-center gap-2 text-slate-400">
                                            <span className="text-3xl">📭</span>
                                            <span className="text-sm">
                                                {search
                                                    ? 'No transactions match your search.'
                                                    : 'No completed payments found for this period.'}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((p, idx) => (
                                    <tr
                                        key={p.transactionId}
                                        className={`transition hover:bg-emerald-50/40 ${idx % 2 === 1 ? 'bg-slate-50/40' : ''}`}
                                    >
                                        {/* Index */}
                                        <td className="px-4 py-3 text-slate-400 tabular-nums">{idx + 1}</td>

                                        {/* Customer Name */}
                                        <td className="px-4 py-3">
                                            {p.customerName
                                                ? <span className="font-semibold text-slate-800">{p.customerName}</span>
                                                : <span className="text-slate-300 italic text-xs">Walk-in</span>}
                                        </td>

                                        {/* Plate */}
                                        <td className="px-4 py-3">
                                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                                                {p.plateNumber}
                                            </span>
                                        </td>

                                        {/* Phone */}
                                        <td className="px-4 py-3 text-slate-600">
                                            {p.phoneNumber ?? <span className="text-slate-300">—</span>}
                                        </td>

                                        {/* Amount */}
                                        <td className="px-4 py-3 font-semibold tabular-nums text-slate-800">
                                            {formatAmount(p.amount)}
                                        </td>

                                        {/* Paid at */}
                                        <td className="px-4 py-3 tabular-nums text-slate-600">
                                            {formatDateTime(p.paidAt, i18n.language)}
                                        </td>

                                        {/* Status badge */}
                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                                ✓ SUCCESS
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Row count footer ────────────────────────────────────── */}
            {!loading && filtered.length > 0 ? (
                <p className="text-right text-xs text-slate-400">
                    Showing {filtered.length} of {report?.items.length ?? 0} transactions
                </p>
            ) : null}
        </div>
    )
}

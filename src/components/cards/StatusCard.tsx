import type { ReactNode } from 'react'

type Variant = 'success' | 'danger' | 'warning'

type Props = {
  title: string
  description: string
  variant: Variant
  action?: ReactNode
}

const variantConfig: Record<Variant, { border: string; bg: string; titleColor: string; descColor: string; icon: string }> = {
  success: {
    border: 'border-emerald-200',
    bg: 'bg-emerald-50',
    titleColor: 'text-emerald-800',
    descColor: 'text-emerald-700',
    icon: '✅',
  },
  danger: {
    border: 'border-red-200',
    bg: 'bg-red-50',
    titleColor: 'text-red-800',
    descColor: 'text-red-700',
    icon: '⛔',
  },
  warning: {
    border: 'border-amber-200',
    bg: 'bg-amber-50',
    titleColor: 'text-amber-800',
    descColor: 'text-amber-700',
    icon: '⚠️',
  },
}

export function StatusCard({ title, description, variant, action }: Props) {
  const cfg = variantConfig[variant]
  return (
    <div className={`flex items-start gap-3 rounded-xl border ${cfg.border} ${cfg.bg} p-4 shadow-sm`}>
      <span className="mt-0.5 text-xl leading-none">{cfg.icon}</span>
      <div className="min-w-0 flex-1">
        <p className={`font-semibold ${cfg.titleColor}`}>{title}</p>
        <p className={`mt-0.5 text-sm ${cfg.descColor}`}>{description}</p>
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
    </div>
  )
}

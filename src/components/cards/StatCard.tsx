type AccentColor = 'blue' | 'green' | 'violet' | 'amber' | 'rose' | 'teal'

type Props = {
  title: string
  value: string
  accent?: AccentColor
  icon?: string
}

const accentBorder: Record<AccentColor, string> = {
  blue: 'border-l-brand-500',
  green: 'border-l-emerald-500',
  violet: 'border-l-violet-500',
  amber: 'border-l-amber-500',
  rose: 'border-l-rose-500',
  teal: 'border-l-teal-500',
}

const accentText: Record<AccentColor, string> = {
  blue: 'text-brand-600',
  green: 'text-emerald-600',
  violet: 'text-violet-600',
  amber: 'text-amber-600',
  rose: 'text-rose-600',
  teal: 'text-teal-600',
}

export function StatCard({ title, value, accent = 'blue', icon }: Props) {
  return (
    <div
      className={`
                relative overflow-hidden rounded-xl border-l-4 bg-white px-5 py-4
                shadow-card hover:shadow-card-hover hover:-translate-y-0.5
                ${accentBorder[accent]}
            `}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{title}</p>
          <p className={`mt-1.5 text-3xl font-bold tracking-tight ${accentText[accent]}`}>{value}</p>
        </div>
        {icon ? (
          <span className="flex-shrink-0 text-2xl opacity-80">{icon}</span>
        ) : null}
      </div>
    </div>
  )
}

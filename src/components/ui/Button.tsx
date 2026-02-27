type Props = {
    label: string
    type?: 'button' | 'submit'
    onClick?: () => void
    disabled?: boolean
    variant?: 'primary' | 'secondary' | 'danger'
}

export function Button({ label, type = 'button', onClick, disabled, variant = 'primary' }: Props) {
    const base =
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold tracking-wide transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 select-none'

    const styles = {
        primary:
            'bg-gradient-to-r from-brand-700 to-brand-500 text-white shadow-sm hover:from-brand-800 hover:to-brand-600 hover:-translate-y-px hover:shadow-md active:translate-y-0 focus-visible:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-sm',
        secondary:
            'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400 hover:-translate-y-px hover:shadow-sm active:translate-y-0 focus-visible:ring-slate-400 disabled:opacity-40 disabled:cursor-not-allowed',
        danger:
            'bg-red-600 text-white shadow-sm hover:bg-red-700 hover:-translate-y-px hover:shadow-md active:translate-y-0 focus-visible:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed',
    }[variant]

    return (
        <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${styles}`}>
            {label}
        </button>
    )
}

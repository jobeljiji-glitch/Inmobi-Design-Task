import type { IconName } from './iconNames'
import { Icon } from './Icon'

export type ChipVariant = 'tonal' | 'outlined' | 'lock'

type Props = {
  /** Leading icon. Chips never rely on colour alone (QA B9): an icon or text carries the meaning. */
  icon?: IconName
  label: string
  variant?: ChipVariant
  selected?: boolean
  /** Trailing chevron for chips that open a sheet ("Worth it? ›"). */
  chevron?: boolean
  onClick?: () => void
  className?: string
  'aria-label'?: string
}

const look: Record<ChipVariant, string> = {
  tonal: 'bg-surface-container text-on-surface',
  outlined: 'text-on-surface outline outline-1 -outline-offset-1 outline-outline-variant',
  lock: 'bg-lock-chip-bg text-lock-text backdrop-blur-[20px]',
}

/** 32 dp compact chip (fully rounded, label 13–14 medium). Interactive chips sit in a 48 dp hit box. */
export function Chip({ icon, label, variant = 'tonal', selected, chevron, onClick, className = '', ...rest }: Props) {
  const body = (
    <span
      className={`type-label-l inline-flex min-h-8 items-center gap-1 rounded-full py-1 ${icon ? 'pl-2' : 'pl-3'} ${chevron ? 'pr-2' : 'pr-3'} transition-transform duration-short ease-standard group-active:scale-[0.98] motion-reduce:group-active:scale-100 group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-surface ${
        selected ? 'bg-primary text-on-primary' : look[variant]
      }`}
    >
      {icon && <Icon name={icon} size="s" fill={variant === 'lock'} />}
      <span className="whitespace-nowrap">{label}</span>
      {chevron && <Icon name="chevron_right" size="s" className="opacity-70" />}
    </span>
  )
  if (!onClick) return <span className={`inline-flex ${className}`}>{body}</span>
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={rest['aria-label']}
      onClick={onClick}
      className={`group inline-flex min-h-touch items-center rounded-full focus-visible:outline-none ${className}`}
    >
      {body}
    </button>
  )
}

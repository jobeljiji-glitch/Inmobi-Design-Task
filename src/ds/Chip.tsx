import type { IconName } from './iconNames'
import { Icon } from './Icon'

export type ChipVariant = 'tonal' | 'outlined' | 'lock'

type Props = {
  /** Required: chips never rely on colour alone (QA B9). */
  icon: IconName
  label: string
  variant?: ChipVariant
  selected?: boolean
  onClick?: () => void
  className?: string
}

const look: Record<ChipVariant, string> = {
  tonal: 'rounded-s bg-primary-container text-on-primary-container',
  outlined: 'rounded-s text-on-surface-variant outline outline-1 -outline-offset-1 outline-outline',
  lock: 'rounded-full bg-lock-chip-bg text-lock-text backdrop-blur-[24px]',
}

/** 32 dp chip with icon + label. Interactive chips get a 48 dp hit area. */
export function Chip({ icon, label, variant = 'tonal', selected, onClick, className = '' }: Props) {
  const body = (
    <span
      className={`type-label-l inline-flex min-h-8 items-center gap-2 py-1 pl-2 pr-3 transition-transform duration-short ease-standard group-active:scale-[0.98] motion-reduce:group-active:scale-100 group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-surface ${look[variant]}`}
    >
      <Icon name={icon} size="s" fill={variant !== 'outlined'} />
      <span>{label}</span>
    </span>
  )
  if (!onClick) return <span className={`inline-flex ${className}`}>{body}</span>
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`group inline-flex min-h-touch items-center rounded-s focus-visible:outline-none ${className}`}
    >
      {body}
    </button>
  )
}

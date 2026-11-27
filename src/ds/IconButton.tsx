import type { IconName } from './iconNames'
import type { ButtonHTMLAttributes } from 'react'
import { Icon } from './Icon'
import type { ButtonSurface } from './Button'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> & {
  icon: IconName
  /** Required: icon buttons have no visible text. */
  'aria-label': string
  surface?: ButtonSurface
}

/** 48 × 48 dp standard icon button. */
export function IconButton({ icon, surface = 'app', className = '', type = 'button', ...rest }: Props) {
  const color =
    surface === 'lock'
      ? 'text-lock-text hover:bg-lock-chip-bg focus-visible:outline-lock-text'
      : 'text-on-surface-variant hover:bg-surface-container-high focus-visible:outline-primary'
  return (
    <button
      type={type}
      className={`inline-flex h-touch w-touch shrink-0 items-center justify-center rounded-full transition-colors duration-short ease-standard focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-40 ${color} ${className}`}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  )
}

import type { IconName } from './iconNames'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon } from './Icon'

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text'
export type ButtonSurface = 'app' | 'lock'
export type ButtonSize = 'm' | 's'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  variant?: ButtonVariant
  /** lock = over the lock-screen image (filled is a light pill, text is white). */
  surface?: ButtonSurface
  /** m = 40 dp visual pill, s = 36 dp. The hit box is always ≥ 48 dp. */
  size?: ButtonSize
  icon?: IconName
  fullWidth?: boolean
  children: ReactNode
}

const styles: Record<ButtonSurface, Record<ButtonVariant, string>> = {
  app: {
    filled: 'bg-primary text-on-primary',
    tonal: 'bg-surface-container text-on-surface',
    outlined: 'text-on-surface outline outline-1 -outline-offset-1 outline-outline',
    text: 'text-accent',
  },
  lock: {
    filled: 'bg-lock-cta-bg text-lock-cta-fg',
    tonal: 'bg-lock-chip-bg text-lock-text backdrop-blur-[20px]',
    outlined: 'text-lock-text outline outline-1 -outline-offset-1 outline-lock-text-muted',
    text: 'text-lock-text',
  },
}

/**
 * Quiet-editorial button on M3 baseline: a compact fully rounded pill (40 / 36 dp) drawn inside a 48 dp hit box,
 * label 14 medium. Filled = ink (one per screen). Grows (never clips) at 200 % text.
 */
export function Button({
  variant = 'filled',
  surface = 'app',
  size = 'm',
  icon,
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: Props) {
  const pad = variant === 'text' ? 'px-3' : icon ? 'pl-3 pr-4' : size === 's' ? 'px-4' : 'px-5'
  return (
    <button
      type={type}
      className={[
        'group relative inline-flex min-h-touch min-w-touch items-center justify-center text-center',
        'focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40',
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      <span
        className={[
          'type-label-l inline-flex w-full items-center justify-center gap-2 rounded-full py-1',
          size === 's' ? 'min-h-control-s' : 'min-h-control',
          'transition-[filter,transform] duration-short ease-standard group-hover:brightness-95 group-active:brightness-90 group-active:scale-[0.98] motion-reduce:group-active:scale-100',
          'group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2',
          surface === 'lock' ? 'group-focus-visible:outline-lock-text' : 'group-focus-visible:outline-primary',
          pad,
          styles[surface][variant],
        ].join(' ')}
      >
        {icon && <Icon name={icon} size="m" />}
        <span>{children}</span>
      </span>
    </button>
  )
}

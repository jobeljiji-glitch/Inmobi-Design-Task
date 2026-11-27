import type { IconName } from './iconNames'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon } from './Icon'

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text'
export type ButtonSurface = 'app' | 'lock'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  variant?: ButtonVariant
  /** lock = over the lock-screen image (filled uses primary-container, text uses white). */
  surface?: ButtonSurface
  icon?: IconName
  fullWidth?: boolean
  children: ReactNode
}

const styles: Record<ButtonSurface, Record<ButtonVariant, string>> = {
  app: {
    filled: 'bg-primary text-on-primary',
    tonal: 'bg-secondary-container text-on-secondary-container',
    outlined: 'text-primary outline outline-1 -outline-offset-1 outline-outline',
    text: 'text-primary',
  },
  lock: {
    filled: 'bg-lock-cta-bg text-lock-cta-fg',
    tonal: 'bg-lock-chip-bg text-lock-text',
    outlined: 'text-lock-text outline outline-1 -outline-offset-1 outline-lock-text-muted',
    text: 'text-lock-text',
  },
}

/** M3 Expressive button: 48 dp min height, fully rounded, label-l. Grows (never clips) at 200 % text. */
export function Button({
  variant = 'filled',
  surface = 'app',
  icon,
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: Props) {
  const pad = variant === 'text' ? 'px-3' : icon ? 'pl-4 pr-6' : 'px-6'
  return (
    <button
      type={type}
      className={[
        'type-label-l relative inline-flex min-h-touch items-center justify-center gap-2 rounded-full py-2 text-center',
        'transition-[filter,opacity,transform] duration-short ease-standard hover:brightness-95 active:brightness-90 active:scale-[0.98] motion-reduce:active:scale-100',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        surface === 'lock' ? 'focus-visible:outline-lock-text' : 'focus-visible:outline-primary',
        'disabled:pointer-events-none disabled:opacity-40',
        pad,
        styles[surface][variant],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {icon && <Icon name={icon} size="m" />}
      <span>{children}</span>
    </button>
  )
}

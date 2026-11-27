import type { IconName } from './iconNames'
import { Icon } from './Icon'

type Props = {
  /** Shown when open, and always the accessible name. */
  label: string
  icon: IconName
  open: boolean
  onToggle: () => void
  /** When open, tapping the label does this (e.g. jump to the swap strip). */
  onAction?: () => void
  /** Which side of the dot the label opens to. */
  side?: 'left' | 'right'
  className?: string
}

/**
 * Garment hotspot over a render: a 12 dp white dot with a soft ring inside a 48 dp hit box. Tap expands it into a
 * small glass label ("New · ₹1,699"); tap the label for its action. Icon + text, never colour alone.
 */
export function Hotspot({ label, icon, open, onToggle, onAction, side = 'right', className = '' }: Props) {
  return (
    <div className={`relative flex items-center ${side === 'left' ? 'flex-row-reverse' : ''} ${className}`}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={onToggle}
        className="group flex h-touch w-touch items-center justify-center rounded-full focus-visible:outline-none"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lock-chip-bg backdrop-blur-[20px] transition-transform duration-short group-active:scale-90 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-lock-text motion-reduce:transition-none">
          <span className="h-3 w-3 rounded-full bg-lock-text" />
        </span>
      </button>
      {open && (
        <button
          type="button"
          onClick={onAction ?? onToggle}
          className={`group absolute top-1/2 flex min-h-touch -translate-y-1/2 items-center focus-visible:outline-none ${
            side === 'left' ? 'right-12' : 'left-12'
          }`}
        >
          <span className="type-label-m inline-flex min-h-[1.75rem] items-center gap-1 whitespace-nowrap rounded-full bg-lock-chip-bg py-1 pl-2 pr-3 text-lock-text backdrop-blur-[20px] group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-lock-text">
            <Icon name={icon} size="s" fill />
            {label}
          </span>
        </button>
      )}
    </div>
  )
}

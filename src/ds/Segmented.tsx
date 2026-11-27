import { useRef, type KeyboardEvent } from 'react'
import { Icon } from './Icon'

type Props<T extends string> = {
  /** Accessible name for the group. */
  label: string
  options: readonly T[]
  value: T
  onChange: (v: T) => void
  className?: string
}

/** M3 segmented buttons (single select): 48 dp, check icon on the selected segment, arrow-key nav. */
export function Segmented<T extends string>({ label, options, value, onChange, className = '' }: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + options.length) % options.length
    onChange(options[n])
    refs.current[n]?.focus()
  }

  return (
    <div role="radiogroup" aria-label={label} className={`flex rounded-full outline outline-1 -outline-offset-1 outline-outline ${className}`}>
      {options.map((o, i) => {
        const on = o === value
        return (
          <button
            key={o}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o)}
            onKeyDown={(e) => onKey(e, i)}
            className={[
              'type-label-l flex min-h-touch min-w-0 flex-1 items-center justify-center gap-2 break-words px-3 py-2 text-center',
              'first:rounded-l-full last:rounded-r-full transition-colors duration-short ease-standard',
              i > 0 ? 'border-l border-outline' : '',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              on ? 'bg-secondary-container text-on-secondary-container' : 'text-on-surface',
            ].join(' ')}
          >
            {on && <Icon name="check" size="m" />}
            <span>{o}</span>
          </button>
        )
      })}
    </div>
  )
}

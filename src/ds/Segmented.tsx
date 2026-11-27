import { useRef, type KeyboardEvent } from 'react'

type Props<T extends string> = {
  /** Accessible name for the group. */
  label: string
  options: readonly T[]
  value: T
  onChange: (v: T) => void
  /** overlay = small glass pill over an image (A1 hero). */
  tone?: 'surface' | 'overlay'
  className?: string
}

/**
 * Compact segmented control (single select): a 36 dp track with the selected segment as a raised pill.
 * Each segment's hit box is 48 dp tall (it overhangs the track by 6 dp). Arrow keys move the selection.
 * Use only for 2–3 short labels; longer choices are a radio list (RadioRow).
 */
export function Segmented<T extends string>({ label, options, value, onChange, tone = 'surface', className = '' }: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const overlay = tone === 'overlay'

  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + options.length) % options.length
    onChange(options[n])
    refs.current[n]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`flex min-h-control-s items-center rounded-full p-[3px] ${
        overlay ? 'bg-lock-chip-bg backdrop-blur-[20px]' : 'bg-surface-container'
      } ${className}`}
    >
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
            className="group -my-[9px] flex min-h-touch min-w-0 flex-1 items-center justify-center focus-visible:outline-none"
          >
            <span
              className={[
                'type-label-m flex min-h-[1.875rem] w-full items-center justify-center whitespace-nowrap rounded-full px-3',
                'transition-colors duration-short ease-standard',
                'group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-1',
                overlay ? 'group-focus-visible:outline-lock-text' : 'group-focus-visible:outline-primary',
                on
                  ? overlay
                    ? 'bg-lock-cta-bg text-lock-cta-fg'
                    : 'bg-surface text-on-surface shadow-e1'
                  : overlay
                    ? 'text-lock-text'
                    : 'text-on-surface-variant',
              ].join(' ')}
            >
              {o}
            </span>
          </button>
        )
      })}
    </div>
  )
}

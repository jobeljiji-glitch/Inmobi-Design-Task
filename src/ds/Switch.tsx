import { Icon } from './Icon'

type Props = {
  label: string
  sub?: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

/** M3 switch (52 × 32 track, check icon on the thumb when on). Native checkbox with role="switch"; row is the target. */
export function Switch({ label, sub, checked, onChange, disabled, className = '' }: Props) {
  return (
    <label
      className={`flex min-h-touch cursor-pointer items-center gap-3 py-2 ${disabled ? 'cursor-default opacity-40' : ''} ${className}`}
    >
      <span className="min-w-0 flex-1">
        <span className="type-body-m block text-on-surface">{label}</span>
        {sub && <span className="type-label-m block font-normal text-on-surface-variant">{sub}</span>}
      </span>
      <span className="relative flex h-touch shrink-0 items-center">
        <input
          type="checkbox"
          role="switch"
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          className={`pointer-events-none flex h-8 w-[3.25rem] items-center rounded-full px-1 transition-colors duration-short ease-standard ${
            checked ? 'bg-primary' : 'border-2 border-outline bg-surface-container-high'
          }`}
        >
          <span
            className={`flex items-center justify-center rounded-full transition-all duration-short ease-standard ${
              checked
                ? 'ml-auto h-6 w-6 bg-on-primary text-primary'
                : 'ml-0 h-4 w-4 bg-outline'
            }`}
          >
            {checked && <Icon name="check" size="s" />}
          </span>
        </span>
      </span>
    </label>
  )
}

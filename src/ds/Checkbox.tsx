import { Icon } from './Icon'

type Props = {
  label: string
  sub?: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

/** M3 checkbox (18 dp box) on a native input; the whole row is the 48 dp target. */
export function Checkbox({ label, sub, checked, onChange, disabled, className = '' }: Props) {
  return (
    <label
      className={`flex min-h-touch cursor-pointer items-center gap-3 py-2 ${disabled ? 'cursor-default opacity-40' : ''} ${className}`}
    >
      <span className="relative -ml-3 flex h-touch w-touch shrink-0 items-center justify-center">
        <input
          type="checkbox"
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          className={`pointer-events-none flex h-[1.125rem] w-[1.125rem] items-center justify-center rounded-[2px] ${
            checked ? 'bg-primary text-on-primary' : 'border-2 border-on-surface-variant'
          }`}
        >
          {checked && <Icon name="check" size="s" className="font-bold" />}
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="type-body-l block text-on-surface">{label}</span>
        {sub && <span className="type-body-m block text-on-surface-variant">{sub}</span>}
      </span>
    </label>
  )
}

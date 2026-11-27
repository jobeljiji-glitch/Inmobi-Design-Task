import { forwardRef } from 'react'

type Props = {
  name: string
  title: string
  /** One line under the title. */
  description?: string
  checked: boolean
  onChange: () => void
  divider?: boolean
}

/**
 * Radio list row (M3 baseline): 20 dp radio, title 14 + one-line description 12, 56 dp min, the whole row is the target.
 * Replaces a segmented control when the choices need words.
 */
export const RadioRow = forwardRef<HTMLInputElement, Props>(function RadioRow(
  { name, title, description, checked, onChange, divider = false },
  ref,
) {
  return (
    <label
      className={`flex min-h-row cursor-pointer items-center gap-3 px-4 py-2 transition-colors duration-short ease-standard hover:bg-surface-container-low has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-primary ${
        divider ? 'border-b border-outline-variant' : ''
      }`}
    >
      <input ref={ref} type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-short ${
          checked ? 'border-primary' : 'border-outline'
        }`}
      >
        <span className={`h-[0.625rem] w-[0.625rem] rounded-full bg-primary transition-transform duration-short ${checked ? 'scale-100' : 'scale-0'}`} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`type-body-m block text-on-surface ${checked ? 'font-medium' : ''}`}>{title}</span>
        {description && <span className="type-label-m block font-normal text-on-surface-variant">{description}</span>}
      </span>
    </label>
  )
})

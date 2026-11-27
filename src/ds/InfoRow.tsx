import type { IconName } from './iconNames'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

type Props = {
  icon?: IconName
  title: string
  sub?: string
  /** Custom trailing content; defaults to a chevron when the row is tappable. */
  trailing?: ReactNode
  /** Leading custom content (e.g. a 40 dp thumbnail) instead of an icon. */
  leading?: ReactNode
  onClick?: () => void
  /** 1 px divider under the row (lists use dividers, not a card per row). */
  divider?: boolean
  className?: string
}

/** List row: 20 dp icon (no blob), title 14 + optional 12 supporting line, trailing. 56 dp min; tappable rows are buttons. */
export function InfoRow({ icon, title, sub, trailing, leading, onClick, divider = false, className = '' }: Props) {
  const inner = (
    <>
      {leading ?? (icon && <Icon name={icon} size="m" className="shrink-0 text-on-surface-variant" />)}
      <span className="min-w-0 flex-1">
        <span className="type-body-m block text-on-surface">{title}</span>
        {sub && <span className="type-label-m block font-normal text-on-surface-variant">{sub}</span>}
      </span>
      {trailing ?? (onClick && <Icon name="chevron_right" size="m" className="shrink-0 text-on-surface-variant" />)}
    </>
  )
  const base = `flex min-h-row w-full items-center gap-3 px-4 py-2 text-left ${divider ? 'border-b border-outline-variant' : ''} ${className}`
  if (!onClick) return <div className={base}>{inner}</div>
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${base} transition-colors duration-short ease-standard hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary`}
    >
      {inner}
    </button>
  )
}

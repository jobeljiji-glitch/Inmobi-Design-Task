import type { IconName } from './iconNames'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

type Props = {
  icon?: IconName
  title: string
  sub?: string
  /** Custom trailing content; defaults to a chevron when the row is tappable. */
  trailing?: ReactNode
  onClick?: () => void
  className?: string
}

/** List row: leading icon, title + optional supporting line, trailing. Min 56 dp; tappable rows are buttons. */
export function InfoRow({ icon, title, sub, trailing, onClick, className = '' }: Props) {
  const inner = (
    <>
      {icon && <Icon name={icon} className="shrink-0 text-on-surface-variant" />}
      <span className="min-w-0 flex-1">
        <span className="type-body-l block text-on-surface">{title}</span>
        {sub && <span className="type-body-m block text-on-surface-variant">{sub}</span>}
      </span>
      {trailing ?? (onClick && <Icon name="chevron_right" className="shrink-0 text-on-surface-variant" />)}
    </>
  )
  const base = `flex min-h-14 w-full items-center gap-4 px-4 py-2 text-left ${className}`
  if (!onClick) return <div className={base}>{inner}</div>
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${base} transition-colors duration-short ease-standard hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary`}
    >
      {inner}
    </button>
  )
}

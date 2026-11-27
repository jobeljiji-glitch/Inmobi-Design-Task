import type { CSSProperties } from 'react'
import type { IconName } from './iconNames'

export type IconSize = 's' | 'm' | 'l'

type Props = {
  /** Material Symbols Rounded ligature name, e.g. "checkroom". */
  name: IconName
  size?: IconSize
  /** Filled variant (FILL axis 1). */
  fill?: boolean
  className?: string
}

/** Decorative icon. Always aria-hidden: the surrounding control carries the label. */
export function Icon({ name, size = 'l', fill = false, className = '' }: Props) {
  const style: CSSProperties = {
    fontSize: `var(--icon-${size})`,
    fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
  }
  return (
    <span className={`icon ${className}`} style={style} aria-hidden="true">
      {name}
    </span>
  )
}

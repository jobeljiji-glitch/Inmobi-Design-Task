type Props = {
  name: string
  size?: 'm' | 'l'
  className?: string
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

/** Initials avatar (40 dp, or 48 dp for "l"). Named for screen readers. */
export function Avatar({ name, size = 'm', className = '' }: Props) {
  const dim = size === 'l' ? 'h-12 w-12 type-title-m' : 'h-10 w-10 type-label-l'
  return (
    <span
      role="img"
      aria-label={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container ${dim} ${className}`}
    >
      <span aria-hidden="true">{initials(name)}</span>
    </span>
  )
}

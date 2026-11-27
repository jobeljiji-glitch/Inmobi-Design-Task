import { useNavigate } from 'react-router-dom'
import { IconButton } from './IconButton'

type Props = {
  title: string
  subtitle?: string
  /** Defaults to system back (history −1). */
  onBack?: () => void
  /** Show the ⋮ overflow button. */
  onOverflow?: () => void
  className?: string
}

/** M3 small top app bar: back, title (+ subtitle), optional overflow. 64 dp min, grows with text. */
export function TopAppBar({ title, subtitle, onBack, onOverflow, className = '' }: Props) {
  const navigate = useNavigate()
  return (
    <header className={`flex min-h-app-bar items-center gap-1 bg-surface px-1 text-on-surface ${className}`}>
      <IconButton icon="arrow_back" aria-label="Back" onClick={onBack ?? (() => navigate(-1))} />
      <div className="min-w-0 flex-1 py-2">
        <h1 className="type-title-l">{title}</h1>
        {subtitle && <p className="type-body-m text-on-surface-variant">{subtitle}</p>}
      </div>
      {onOverflow && <IconButton icon="more_vert" aria-label="More options" onClick={onOverflow} />}
    </header>
  )
}

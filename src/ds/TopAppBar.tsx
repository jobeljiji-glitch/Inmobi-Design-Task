import { useNavigate } from 'react-router-dom'
import { IconButton } from './IconButton'

type Props = {
  title: string
  subtitle?: string
  /** Defaults to system back (history −1). */
  onBack?: () => void
  /** Show the ⋮ overflow button. */
  onOverflow?: () => void
  /** overlay = transparent over an image with white content (the caller supplies the scrim). */
  tone?: 'surface' | 'overlay'
  className?: string
}

/** M3 small top app bar: back, title (+ subtitle), optional overflow. 56 dp min, grows with text. */
export function TopAppBar({ title, subtitle, onBack, onOverflow, tone = 'surface', className = '' }: Props) {
  const navigate = useNavigate()
  const overlay = tone === 'overlay'
  const surface = overlay ? 'lock' : 'app'
  return (
    <header
      className={`flex min-h-app-bar items-center gap-1 px-1 transition-colors duration-short ease-standard ${
        overlay ? 'bg-transparent text-lock-text' : 'bg-surface text-on-surface'
      } ${className}`}
    >
      <IconButton icon="arrow_back" aria-label="Back" surface={surface} onClick={onBack ?? (() => navigate(-1))} />
      <div className="min-w-0 flex-1 py-2">
        <h1 className="type-title-m">{title}</h1>
        {subtitle && <p className={`type-label-m font-normal ${overlay ? 'text-lock-text-muted' : 'text-on-surface-variant'}`}>{subtitle}</p>}
      </div>
      {onOverflow && <IconButton icon="more_vert" aria-label="More options" surface={surface} onClick={onOverflow} />}
    </header>
  )
}

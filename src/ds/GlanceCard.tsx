import { useRef, type PointerEvent } from 'react'
import { copy } from '../data/copy'
import { Button } from './Button'
import { Chip } from './Chip'
import { IconButton } from './IconButton'

type Action = { label: string; onClick?: () => void }

type Props = {
  eyebrow: string
  /** ≤ 6 words (QA B1). */
  headline: string
  sub: string
  primary: Action
  /** Usually "Not now". */
  secondary?: Action
  /** Opens the long-press menu; also wired to a visible ⋮ for keyboard / screen-reader users. */
  onMore?: () => void
  className?: string
}

const LONG_PRESS_MS = 500
const TOUCH_SLOP_PX = 8

function guard(p: Props) {
  if (!import.meta.env.DEV) return
  const words = p.headline.trim().split(/\s+/).length
  if (words > 6) console.warn(`GlanceCard: headline has ${words} words (max 6): "${p.headline}"`)
  for (const t of [p.eyebrow, p.headline, p.sub, p.primary.label, p.secondary?.label ?? '']) {
    if (t.includes('₹')) console.error(`GlanceCard: no price on the lock screen (QA A8): "${t}"`)
  }
}

/**
 * Lock-screen Glance card. By construction it always carries the "Styled by Glance AI" chip (QA A7)
 * and has no price slot (QA A8). 1 eyebrow, 1 headline, 1 sub, 1 primary, 1 text button.
 * Heights are content-driven so 200 % text grows the card instead of clipping it.
 */
export function GlanceCard(props: Props) {
  const { eyebrow, headline, sub, primary, secondary, onMore, className = '' } = props
  guard(props)
  const timer = useRef<number | undefined>(undefined)
  const origin = useRef<{ x: number; y: number } | null>(null)

  const clear = () => {
    window.clearTimeout(timer.current)
    origin.current = null
  }
  const start = (e: PointerEvent) => {
    if (!onMore || (e.target as HTMLElement).closest('button')) return
    clear()
    origin.current = { x: e.clientX, y: e.clientY }
    timer.current = window.setTimeout(onMore, LONG_PRESS_MS)
  }
  // A swipe is not a long-press: cancel once the finger moves more than the touch slop.
  const move = (e: PointerEvent) => {
    const o = origin.current
    if (o && Math.hypot(e.clientX - o.x, e.clientY - o.y) > TOUCH_SLOP_PX) clear()
  }

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <Chip variant="lock" icon="auto_awesome" label={copy.lock.label} />
      <article
        aria-roledescription="Glance card"
        aria-label={headline}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={clear}
        onPointerLeave={clear}
        onPointerCancel={clear}
        onContextMenu={(e) => onMore && e.preventDefault()}
        className="relative w-full select-none rounded-xl border border-lock-card-border bg-lock-card-bg p-5 text-lock-text backdrop-blur-[24px] backdrop-saturate-[1.2]"
      >
        {onMore && (
          <IconButton
            icon="more_vert"
            aria-label="More options"
            surface="lock"
            onClick={onMore}
            className="absolute right-1 top-1"
          />
        )}
        <p className={`type-label-m tracking-wide text-lock-text-muted ${onMore ? 'pr-10' : ''}`}>{eyebrow}</p>
        <h2 className={`type-headline-s mt-1 ${onMore ? 'pr-10' : ''}`}>{headline}</h2>
        <p className="type-body-m mt-1 text-lock-text-muted">{sub}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button surface="lock" variant="filled" onClick={primary.onClick}>
            {primary.label}
          </Button>
          {secondary && (
            <Button surface="lock" variant="text" onClick={secondary.onClick}>
              {secondary.label}
            </Button>
          )}
        </div>
      </article>
    </div>
  )
}

import { useId, useRef, type PointerEvent } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'motion/react'
import { copy } from '../data/copy'
import { Button } from './Button'
import { Icon } from './Icon'

type Action = { label: string; onClick?: () => void }

type Props = {
  /** Kit eyebrow ("SAT 5 – SUN 6 DEC"); shown in sentence case after "Styled by Glance AI · ". */
  eyebrow: string
  /** ≤ 6 words (QA B1). */
  headline: string
  /** Supporting line: the card's accessible description (the notification layout has no room for it). */
  sub: string
  /** Show the supporting line under the headline (LS2: the vote count stays readable). Default: description only. */
  showSub?: boolean
  primary: Action
  /** "Not now": swipe the card sideways, or the focusable action for keyboard / screen-reader users. */
  dismiss: Action
  /** Long-press menu; also a focusable "More options" action. */
  onMore?: () => void
  className?: string
}

const LONG_PRESS_MS = 500
const TOUCH_SLOP_PX = 8
const SWIPE_PX = 96

function guard(p: Props) {
  if (!import.meta.env.DEV) return
  const words = p.headline.trim().split(/\s+/).length
  if (words > 6) console.warn(`GlanceCard: headline has ${words} words (max 6): "${p.headline}"`)
  for (const t of [p.eyebrow, p.headline, p.sub, p.primary.label, p.dismiss.label]) {
    if (t.includes('₹')) console.error(`GlanceCard: no price on the lock screen (QA A8): "${t}"`)
  }
}

/** "SAT 5 – SUN 6 DEC" → "Sat 5 – Sun 6 Dec" */
const sentence = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase())

/**
 * Lock-screen Glance card, shaped like an Android notification (≤ 92 dp at 360 × 800): row 1 "✦ Styled by Glance AI ·
 * date" (QA A7, rendered here, not a prop), row 2 the headline, a compact light CTA on the right. No price slot (A8).
 * Not now = swipe sideways (then Undo), long-press = the menu; both also exist as focusable actions (A5: ≤ 2 taps).
 * Heights are content-driven, so 200 % text grows the card instead of clipping it.
 */
export function GlanceCard(props: Props) {
  const { eyebrow, headline, sub, showSub = false, primary, dismiss, onMore, className = '' } = props
  guard(props)
  const subId = useId()
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const opacity = useTransform(x, [-240, 0, 240], [0, 1, 0])
  const timer = useRef<number | undefined>(undefined)
  const origin = useRef<{ x: number; y: number } | null>(null)
  const gone = useRef(false)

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
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x
    const out = Math.abs(dx) > SWIPE_PX || Math.abs(info.velocity.x) > 600
    if (!out || gone.current) {
      animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 })
      return
    }
    gone.current = true
    const dir = Math.sign(dx || info.velocity.x)
    animate(x, dir * 420, reduce ? { duration: 0 } : { duration: 0.18, ease: [0.3, 0, 1, 1] }).then(() => dismiss.onClick?.())
  }

  return (
    <motion.article
      aria-roledescription="Glance card"
      aria-label={headline}
      aria-describedby={subId}
      drag="x"
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      dragMomentum={false}
      onDragEnd={onDragEnd}
      style={{ x, opacity }}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={clear}
      onPointerLeave={clear}
      onPointerCancel={clear}
      onContextMenu={(e) => onMore && e.preventDefault()}
      className={`relative w-full touch-pan-y select-none rounded-xl border border-lock-card-border bg-lock-card-bg py-2 pl-4 pr-2 text-lock-text backdrop-blur-[22px] backdrop-saturate-[1.2] ${className}`}
    >
      <p className="type-card-meta flex min-w-0 items-start gap-1 pr-2 pt-1 text-lock-text-muted">
        <Icon name="auto_awesome" size="s" fill className="shrink-0 text-lock-text" />
        {/* Wraps, never truncates: "Styled by Glance AI" must always be readable (A7). */}
        <span>
          {copy.lock.label} · {sentence(eyebrow)}
        </span>
      </p>
      {/* At large text sizes the CTA wraps under the headline instead of squeezing it. */}
      <div className="flex flex-wrap items-center gap-x-2">
        <h2 className="type-card-headline min-w-[8.5rem] flex-1 py-1">{headline}</h2>
        <Button surface="lock" variant="filled" size="s" onClick={primary.onClick} className="shrink-0">
          {primary.label}
        </Button>
      </div>
      <p id={subId} className={showSub ? 'type-card-meta -mt-1 pb-1 tabular-nums text-lock-text-muted' : 'sr-only'}>
        {sub}
      </p>
      {/* Keyboard / screen-reader equivalents of swipe and long-press; shown when focused. */}
      <div className="sr-only flex gap-1 focus-within:not-sr-only focus-within:-ml-3 focus-within:pb-1">
        <Button surface="lock" variant="text" size="s" onClick={dismiss.onClick}>
          {dismiss.label}
        </Button>
        {onMore && (
          <Button surface="lock" variant="text" size="s" onClick={onMore}>
            {copy.lockExtra.moreOptions}
          </Button>
        )}
      </div>
    </motion.article>
  )
}

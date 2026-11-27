import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from 'motion/react'
import { copy } from '../../data/copy'

type Props = {
  cards: { key: string; node: ReactNode }[]
  index: number
  onIndex: (i: number) => void
}

const SWIPE_PX = 48

/**
 * The Glance stack: swipe left / right (or ←/→, or the dots) between cards. Off-screen cards are inert.
 * Cards align at the bottom so a shorter card doesn't float.
 */
export function LockDeck({ cards, index, onIndex }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const pages = useRef<(HTMLDivElement | null)[]>([])
  const [w, setW] = useState(0)
  const x = useMotionValue(0)
  const reduce = useReducedMotion()
  const n = cards.length

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const c = animate(x, -index * w, reduce ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 40 })
    pages.current.forEach((p, i) => p && (p.inert = i !== index))
    return () => c.stop()
  }, [index, w, reduce, x])

  const go = (i: number) => onIndex(Math.max(0, Math.min(n - 1, i)))
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x
    if (dx < -SWIPE_PX || info.velocity.x < -400) go(index + 1)
    else if (dx > SWIPE_PX || info.velocity.x > 400) go(index - 1)
    else animate(x, -index * w, { type: 'spring', stiffness: 400, damping: 40 })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(index + 1)
    else if (e.key === 'ArrowLeft') go(index - 1)
  }

  return (
    <section aria-roledescription="carousel" aria-label={copy.lockExtra.deckLabel} onKeyDown={onKeyDown} className={n > 1 ? '' : 'pb-4'}>
      <div ref={box} className="overflow-hidden">
        <motion.div
          className="flex items-end"
          style={{ x }}
          drag={n > 1 ? 'x' : false}
          dragConstraints={{ left: -(n - 1) * w, right: 0 }}
          dragElastic={0.15}
          dragMomentum={false}
          onDragEnd={onDragEnd}
        >
          {cards.map((c, i) => (
            <div
              key={c.key}
              ref={(el) => (pages.current[i] = el)}
              className="w-full shrink-0 px-4"
              aria-hidden={i !== index}
            >
              {c.node}
            </div>
          ))}
        </motion.div>
      </div>
      {n > 1 && (
        <div className="flex justify-center gap-2">
          {cards.map((c, i) => (
            <button
              key={c.key}
              type="button"
              aria-label={copy.lockExtra.dotLabel(i + 1, n)}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => go(i)}
              className="flex h-touch w-touch items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lock-text"
            >
              <span className={`h-2 rounded-full transition-all duration-short ${i === index ? 'w-4 bg-lock-text' : 'w-2 bg-lock-dot'}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

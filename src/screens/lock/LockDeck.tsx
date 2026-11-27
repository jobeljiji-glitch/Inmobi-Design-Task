import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { copy } from '../../data/copy'

type Props = {
  cards: { key: string; node: ReactNode }[]
  index: number
  onIndex: (i: number) => void
}

/**
 * The Glance stack: the dots (or ←/→) page between cards. A sideways swipe on a card dismisses it, like an Android
 * notification, so the deck itself doesn't drag. Off-screen cards are inert. Cards align at the bottom.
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
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(index + 1)
    else if (e.key === 'ArrowLeft') go(index - 1)
  }

  return (
    <section aria-roledescription="carousel" aria-label={copy.lockExtra.deckLabel} onKeyDown={onKeyDown} >
      <div ref={box} className="overflow-hidden">
        <motion.div
          className="flex items-end"
          style={{ x }}
        >
          {cards.map((c, i) => (
            <div
              key={c.key}
              ref={(el) => (pages.current[i] = el)}
              className="w-full shrink-0 px-3"
              aria-hidden={i !== index}
            >
              {c.node}
            </div>
          ))}
        </motion.div>
      </div>
      {n > 1 && (
        <div className="-my-3 flex justify-center">
          {cards.map((c, i) => (
            <button
              key={c.key}
              type="button"
              aria-label={copy.lockExtra.dotLabel(i + 1, n)}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => go(i)}
              className="flex h-touch w-touch items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lock-text"
            >
              <span className={`h-[0.375rem] rounded-full transition-all duration-short ${i === index ? 'w-3 bg-lock-text' : 'w-[0.375rem] bg-lock-dot'}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

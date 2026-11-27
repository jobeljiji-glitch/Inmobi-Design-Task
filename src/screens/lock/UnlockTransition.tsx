import { useEffect, useLayoutEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Icon } from '../../ds'
import { copy } from '../../data/copy'

export const UNLOCK_PULSE_MS = 400
export const HERO_EXPAND_MS = 450

type Props = {
  /** Called after the pulse (and the hero expand, when there is one). */
  onDone: () => void
  /** True while the lock image is opening into the A1 hero (the caller animates the image). */
  expanding: boolean
  onPulseEnd: () => void
}

/**
 * UN: fingerprint centred on the lock shortcut row's fingerprint area with the unlock hint, a 400 ms pulse, then (when going to the
 * look) the caller expands the image into the A1 hero. Reduced motion: no pulse, no expand, straight through.
 */
export function UnlockTransition({ onDone, expanding, onPulseEnd }: Props) {
  const reduce = useReducedMotion()
  // Latest callbacks without restarting the timers on every parent render.
  const cb = useRef({ onDone, onPulseEnd })
  useLayoutEffect(() => {
    cb.current = { onDone, onPulseEnd }
  })

  useEffect(() => {
    if (reduce) {
      cb.current.onDone()
      return
    }
    const t = window.setTimeout(() => cb.current.onPulseEnd(), UNLOCK_PULSE_MS)
    return () => window.clearTimeout(t)
  }, [reduce])

  useEffect(() => {
    if (!expanding || reduce) return
    const t = window.setTimeout(() => cb.current.onDone(), HERO_EXPAND_MS)
    return () => window.clearTimeout(t)
  }, [expanding, reduce])

  if (reduce) return null
  return (
    <motion.div
      className="absolute inset-x-0 z-40 flex flex-col items-center gap-3 text-lock-text"
      style={{ bottom: 'calc(var(--gesture-h) + 0.5rem + var(--lock-shortcut) / 2 - 2rem)' }}
      role="status"
      aria-live="polite"
      initial={{ opacity: 0 }}
      animate={{ opacity: expanding ? 0 : 1 }}
      transition={{ duration: 0.15 }}
    >
      <p className="type-body-m">{copy.unlock.hint}</p>
      <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-lock-chip-bg">
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-lock-text"
          initial={{ scale: 1, opacity: 0.7 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: UNLOCK_PULSE_MS / 1000, ease: [0.2, 0, 0, 1] }}
        />
        <motion.span
          initial={{ scale: 1 }}
          animate={{ scale: [1, 0.88, 1] }}
          transition={{ duration: UNLOCK_PULSE_MS / 1000 }}
          className="flex"
        >
          <Icon name="fingerprint" size="l" />
        </motion.span>
      </span>
    </motion.div>
  )
}

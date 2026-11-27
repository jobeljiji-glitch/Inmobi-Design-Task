import { forwardRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Chip, Icon } from '../../../ds'
import { copy } from '../../../data/copy'
import type { HeroPick } from '../../../logic/look'
import { HERO_LAYOUT_ID } from '../../shared/hero'
import { HERO_LOAD, REGENERATED_KEY, SIZES, recropPoint, renderSrc } from '../../shared/images'

type Props = {
  pick: HeroPick
  price: number
  /** The 1.2 s "regenerating" sweep after Not me. */
  shimmer: boolean
  onJacket: () => void
}

/** Tag anchors in the render's own coordinates (same pose in 03–06): jacket chest, and the kurta / shirt sleeve. */
const TAG = { jacket: { x: 51, y: 44 }, owned: { x: 66, y: 53 } }

/**
 * A1 hero: the top 62 % of the screen, the render laid out exactly as on the lock screen so the unlock clip lands
 * on the same pixels. Tags are icon + text (never colour alone); the honesty labels sit bottom-left.
 */
export const LookHero = forwardRef<HTMLDivElement, Props>(function LookHero({ pick, price, shimmer, onJacket }, ref) {
  const reduce = useReducedMotion()
  const key = `${pick.render}-${pick.recrop}`
  // 10 is a re-framing of 03, so the tags move with the garment.
  const regenerated = pick.render === REGENERATED_KEY
  const jacketAt = regenerated ? recropPoint(TAG.jacket) : TAG.jacket
  const ownedAt = regenerated ? recropPoint(TAG.owned) : TAG.owned
  return (
    <motion.div ref={ref} layoutId={HERO_LAYOUT_ID} className="hero-frame relative overflow-hidden bg-device-screen">
      <div className="hero-canvas">
        <AnimatePresence initial={false}>
          <motion.img
            key={key}
            {...renderSrc(pick.render)}
            sizes={SIZES.screen}
            {...HERO_LOAD}
            alt={copy.a1.alt[pick.alt]}
            className={`absolute inset-0 h-full w-full object-cover ${pick.recrop ? 'hero-recrop' : ''}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: [0.2, 0, 0, 1] }}
          />
        </AnimatePresence>

        <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${jacketAt.x}%`, top: `${jacketAt.y}%` }}>
          <Chip icon="add" label={copy.a1Extra.tagNew(price)} variant="tonal" onClick={onJacket} className="shadow-e3" />
        </div>
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${ownedAt.x}%`, top: `${ownedAt.y}%` }}
          aria-label={copy.a1Extra.yoursAria}
          role="note"
        >
          <Chip icon="check" label={copy.a1.tag.yours} variant="lock" />
        </div>
      </div>

      {shimmer && !reduce && (
        <motion.div
          className="hero-shimmer pointer-events-none absolute inset-0"
          initial={{ backgroundPosition: '150% 0' }}
          animate={{ backgroundPosition: '-50% 0' }}
          transition={{ duration: 1.2, ease: 'linear' }}
          aria-hidden="true"
        />
      )}

      {/* Non-interactive labels: at 200 % text they may wrap over the tags, so they never block the jacket tag. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-3">
        <span className="type-label-m inline-flex min-h-8 items-center gap-1 rounded-full bg-lock-chip-bg px-3 text-lock-text">
          <Icon name="visibility" size="s" />
          {copy.a1.preview}
        </span>
        <span className="type-label-m inline-flex min-h-8 items-center gap-1 rounded-full bg-lock-chip-bg px-3 text-lock-text">
          <Icon name="auto_awesome" size="s" fill />
          {copy.a1Extra.styledBy}
        </span>
      </div>
    </motion.div>
  )
})

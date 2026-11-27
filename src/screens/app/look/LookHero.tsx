import { forwardRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Hotspot, Icon } from '../../../ds'
import { copy } from '../../../data/copy'
import type { HeroPick } from '../../../logic/look'
import { HERO_LAYOUT_ID } from '../../shared/hero'
import { HERO_LOAD, REGENERATED_KEY, SIZES, recropPoint, renderSrc } from '../../shared/images'

type Props = {
  pick: HeroPick
  price: number
  /** The 1.2 s "regenerating" sweep after Not me. */
  shimmer: boolean
  /** The jacket hotspot's label jumps to the swap strip. */
  onJacket: () => void
}

/** Hotspot anchors in the render's own coordinates (same pose in 03–06): jacket chest, and the kurta / shirt sleeve. */
const TAG = { jacket: { x: 51, y: 44 }, owned: { x: 66, y: 53 } }

/**
 * A1 hero: the top 68 % of the screen, full-bleed and square-cornered, the render laid out exactly as on the lock
 * screen so the unlock clip lands on the same pixels. Garments carry small dot hotspots that open to "New · ₹1,699" /
 * "Yours". Honesty captions sit bottom-left / bottom-right above the panel that overlaps the hero by 16 dp.
 */
export const LookHero = forwardRef<HTMLDivElement, Props>(function LookHero({ pick, price, shimmer, onJacket }, ref) {
  const reduce = useReducedMotion()
  const [openTag, setOpenTag] = useState<'jacket' | 'owned' | null>('jacket')
  const key = `${pick.render}-${pick.recrop}`
  // 10 is a re-framing of 03, so the hotspots move with the garment.
  const regenerated = pick.render === REGENERATED_KEY
  const jacketAt = regenerated ? recropPoint(TAG.jacket) : TAG.jacket
  const ownedAt = regenerated ? recropPoint(TAG.owned) : TAG.owned
  const toggle = (t: 'jacket' | 'owned') => setOpenTag((o) => (o === t ? null : t))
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
          <Hotspot
            icon="add"
            label={copy.a1Extra.tagNew(price)}
            open={openTag === 'jacket'}
            onToggle={() => toggle('jacket')}
            onAction={onJacket}
            side="left"
          />
        </div>
        <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${ownedAt.x}%`, top: `${ownedAt.y}%` }}>
          <Hotspot icon="check" label={copy.a1.tag.yours} open={openTag === 'owned'} onToggle={() => toggle('owned')} />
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

      {/* Captions over a short bottom scrim; 16 dp + 8 dp up so the panel's overlap never covers them. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-lock-scrim-bottom" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex flex-wrap items-end justify-between gap-x-3 px-4 text-lock-text">
        <span className="type-caption inline-flex items-center gap-1">
          <Icon name="visibility" size="s" />
          {copy.a1.preview}
        </span>
        <span className="type-caption inline-flex items-center gap-1">
          <Icon name="auto_awesome" size="s" fill />
          {copy.a1Extra.styledBy}
        </span>
      </div>
    </motion.div>
  )
})

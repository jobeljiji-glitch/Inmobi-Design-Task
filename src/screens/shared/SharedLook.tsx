import { Icon } from '../../ds'
import { copy } from '../../data/copy'
import { heroFor } from '../../logic/look'
import { showFlatLay } from '../../logic/lock'
import { productById, useProto } from '../../store/useProto'
import { HERO_LOAD, LAZY_LOAD, SIZES, sharedLookImage } from './images'

type Props = {
  /** Show the "Preview, not a photo" label on a render (off for tiny thumbnails). */
  label?: boolean
  className?: string
  /** The screen's main image (A2, W1): eager, high priority. Off for the small chat / share-sheet cards. */
  priority?: boolean
  /** Rendered width hint for srcset. */
  sizes?: string
}

/**
 * The look as it leaves the phone (A2 preview, chat link card, W1). Follows the chosen jacket and hide-my-photo:
 * with it on, no render of him is shared, only the jacket (08 flat-lay for j1, the packshot for j2 / j3).
 */
export function SharedLook({ label = true, className = '', priority = false, sizes = SIZES.screen }: Props) {
  const s = useProto()
  const product = productById(s.swapChoice)
  const pick = heroFor(product, 'sangeet', s.previewRetired)
  const img = sharedLookImage(product.id, pick.render, showFlatLay(s.settings))
  return (
    <div className={`relative overflow-hidden bg-surface-container-high ${className}`}>
      <img
        src={img.src}
        srcSet={img.srcSet}
        sizes={sizes}
        {...(priority ? HERO_LOAD : LAZY_LOAD)}
        alt={
          !img.flat
            ? copy.w1Extra.alt
            : product.id === 'j1'
              ? copy.w1Extra.flatlayAlt
              : copy.a1Extra.packshotAlt(product.name)
        }
        className={`h-full w-full ${img.flat ? 'object-contain' : 'object-cover object-[50%_30%]'}`}
      />
      {label && !img.flat && (
        <span className="type-label-m pointer-events-none absolute bottom-2 left-2 inline-flex min-h-8 items-center gap-1 rounded-full bg-lock-chip-bg px-3 text-lock-text">
          <Icon name="visibility" size="s" />
          {copy.a1.preview}
        </span>
      )}
    </div>
  )
}

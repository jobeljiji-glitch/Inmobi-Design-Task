import { Navigate, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Button, Icon, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import { formatDay } from '../../logic/time'
import { productById, useProto } from '../../store/useProto'
import { LAZY_LOAD, SIZES, packshotSrc, renderSrc } from '../shared/images'

const x = copy.a3Extra

/**
 * A4 · Ordered. Check, the delivery date, the Sunday look (image 06), and the promise that the stylist leaves
 * his lock screen after the wedding (LS0 = family photo). Done → LS3 if he asked for the reminder, else LS0.
 */
export function Ordered() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const s = useProto()
  if (!s.purchased) return <Navigate to="/app/checkout" replace />

  const product = productById(s.purchasedId ?? s.swapChoice)
  const price = s.purchasedPrice ?? product.price
  // Only j1 has a wedding render (06); j2 / j3 show their packshot for Sunday.
  const hasRender = !!product.renders?.wedding

  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/lock/2')
  }
  const done = () => navigate(s.remindMe ? '/lock/3' : '/lock/0')

  return (
    <div className="flex min-h-full flex-col">
      <TopAppBar title={copy.a4.title} onBack={back} />

      <div className="flex flex-1 flex-col gap-4 px-4 pb-4">
        <div className="flex items-center gap-4" aria-live="polite">
          <motion.span
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-success-container text-on-success-container"
            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          >
            <Icon name="check" size="l" className="font-bold" />
          </motion.span>
          <div className="min-w-0">
            <p className="type-headline-s text-on-surface">{copy.a4Extra.delivery(formatDay(product.arrives))}</p>
            <p className="type-body-m text-on-surface-variant">{copy.a4Extra.orderedFor(x.itemName(product.id), price)}</p>
            <p className="type-body-m text-on-surface-variant">{copy.a3.seller}</p>
          </div>
        </div>

        {/* Above the fold at 360 × 800. The stylist retires after the event: his family photo comes back (LS0). */}
        <p className="type-body-l flex gap-3 text-on-surface">
          <Icon name="wallpaper" size="m" className="shrink-0 text-on-surface-variant" />
          {copy.a4.lockscreen}
        </p>
        {s.remindMe && (
          <p className="type-body-m flex gap-3 text-on-surface-variant">
            <Icon name="event" size="m" className="shrink-0" />
            {copy.a4Extra.reminderOn}
          </p>
        )}

        {/* Sunday look: same jacket, white shirt (image 06). */}
        <section aria-labelledby="sunday-title" className="overflow-hidden rounded-xl bg-surface-container-low shadow-e1">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-container">
            {hasRender ? (
              <img
                {...renderSrc('06-wedding-j1')}
                sizes={SIZES.screen}
                {...LAZY_LOAD}
                alt={copy.a4Extra.sundayAlt}
                className="h-full w-full object-cover object-[50%_22%]"
              />
            ) : (
              <img
                {...packshotSrc(product.id)}
                sizes={SIZES.screen}
                {...LAZY_LOAD}
                alt={copy.a4Extra.sundayPackshotAlt(x.itemName(product.id))}
                className="h-full w-full object-contain p-6"
              />
            )}
            {hasRender && (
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
            )}
          </div>
          <div className="p-4">
            <h2 id="sunday-title" className="type-label-l text-on-surface-variant">
              {copy.a4Extra.sundayTitle}
            </h2>
            <p className="type-title-m mt-1 text-on-surface">{copy.a4.sunday}</p>
          </div>
        </section>

      </div>

      <div className="sticky bottom-0 bg-surface px-4 pb-3 pt-3">
        <Button fullWidth onClick={done}>
          {copy.a4.done}
        </Button>
      </div>
    </div>
  )
}

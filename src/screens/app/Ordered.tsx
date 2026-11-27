import { Navigate, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Button, Icon, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import { formatDay } from '../../logic/time'
import { productById, useProto } from '../../store/useProto'
import { LAZY_LOAD, SIZES, packshotSrc, renderSrc } from '../shared/images'

const x = copy.a3Extra

/**
 * A4 · Ordered. A small check and the delivery date, the Sunday look (image 06), and the one-line promise that the stylist leaves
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
    <div className="flex min-h-full flex-col bg-surface">
      <TopAppBar title={copy.a4.title} onBack={back} />

      <div className="flex flex-1 flex-col px-4 pb-4">
        {/* Compact confirmation: a small check, the date, the item. */}
        <div aria-live="polite">
          <p className="type-title-l flex items-center gap-2 text-on-surface">
            <motion.span
              className="flex shrink-0 text-success"
              initial={reduce ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            >
              <Icon name="check_circle" fill />
            </motion.span>
            {copy.a4Extra.delivery(formatDay(product.arrives))}
          </p>
          <p className="type-body-m mt-1 text-on-surface-variant">{copy.a4Extra.orderedFor(x.itemName(product.id), price)}</p>
          <p className="type-label-m font-normal text-on-surface-variant">{copy.a3.seller}</p>
        </div>

        {/* Sunday look: same jacket, white shirt (image 06), a 3:2 crop. */}
        <section aria-labelledby="sunday-title" className="mt-4">
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-m bg-surface-container">
            {hasRender ? (
              <img
                {...renderSrc('06-wedding-j1')}
                sizes={SIZES.screen}
                {...LAZY_LOAD}
                alt={copy.a4Extra.sundayAlt}
                className="h-full w-full object-cover object-[50%_20%]"
              />
            ) : (
              <img
                {...packshotSrc(product.id)}
                sizes={SIZES.screen}
                {...LAZY_LOAD}
                alt={copy.a4Extra.sundayPackshotAlt(x.itemName(product.id))}
                className="h-full w-full object-contain p-4"
              />
            )}
            {hasRender && (
              <>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-lock-scrim-bottom" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-3 px-3 pb-2 text-lock-text">
                  <span className="type-caption inline-flex items-center gap-1">
                    <Icon name="visibility" size="s" />
                    {copy.a1.preview}
                  </span>
                  <span className="type-caption inline-flex items-center gap-1">
                    <Icon name="auto_awesome" size="s" fill />
                    {copy.a1Extra.styledBy}
                  </span>
                </div>
              </>
            )}
          </div>
          <h2 id="sunday-title" className="type-label-m mt-2 text-on-surface-variant">
            {copy.a4Extra.sundayTitle}
          </h2>
          <p className="type-title-m text-on-surface">{copy.a4.sunday}</p>
        </section>

        {/* The stylist retires after the event: his family photo comes back (LS0). */}
        <p className="type-label-m mt-4 flex items-center gap-1 font-normal text-on-surface-variant">
          <Icon name="wallpaper" size="s" className="shrink-0" />
          {copy.a4.lockscreen}
        </p>
        {s.remindMe && (
          <p className="type-label-m mt-1 flex items-center gap-1 font-normal text-on-surface-variant">
            <Icon name="event" size="s" className="shrink-0" />
            {copy.a4Extra.reminderOn}
          </p>
        )}
      </div>

      <div className="sticky bottom-0 bg-surface px-4 pb-2 pt-2">
        <Button fullWidth onClick={done}>
          {copy.a4.done}
        </Button>
      </div>
    </div>
  )
}

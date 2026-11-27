import type { IconName } from '../../ds/iconNames'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button, Checkbox, Icon, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import look from '../../data/look.json'
import { recheck, seenOf, type CheckoutNotice } from '../../logic/checkout'
import { formatINR } from '../../logic/money'
import { formatDay, weekdayOf } from '../../logic/time'
import { dispatch, selectCheckout, useProto } from '../../store/useProto'
import { UpiSheetMock } from '../mocks/UpiSheetMock'
import { LAZY_LOAD, SIZES, packshotSrc } from '../shared/images'

const x = copy.a3Extra

const noticeText = (n: CheckoutNotice) =>
  n.key === 'a3.price-changed' ? x.priceChanged(n.from, n.to) : n.key === 'a3.soldout' ? x.soldout(look.user.size, n.to.price) : copy.a3.late

/** Owned pieces in the look: a neutral tile (no photo of his own clothes exists) with a ✓, never in the cart. */
const OWNED_ICON: Record<string, IconName> = { o1: 'checkroom', o4: 'steps' }

/**
 * A3 · Checkout. Delivery first (the real cut-off, no countdown), then what changed, the one new piece, what he
 * already owns (not added), the seller as text, the opt-in reminder, total and Pay. Price and stock are checked
 * again on Pay: if anything moved since he looked, he sees the new total before any payment step.
 */
export function Checkout() {
  const navigate = useNavigate()
  const s = useProto()
  const r = selectCheckout(s)
  const [seen, setSeen] = useState(() => seenOf(r))
  const [rechecked, setRechecked] = useState(false)
  const [upi, setUpi] = useState(false)

  if (s.purchased) return <Navigate to="/app/ordered" replace />

  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/lock/2')
  }

  const onPay = () => {
    const fresh = selectCheckout(useProto.getState())
    const check = recheck(seen, fresh)
    if (check.ok) {
      setRechecked(false)
      setUpi(true)
      return
    }
    setSeen(seenOf(fresh))
    setRechecked(true)
  }

  const onPaid = () => {
    const fresh = selectCheckout(useProto.getState())
    if (!fresh.canPay || !fresh.item) return setUpi(false)
    dispatch({ type: 'purchase', productId: fresh.item.product.id, price: fresh.item.price })
    navigate('/app/ordered', { replace: true })
  }

  const swapped = r.notices.find((n) => n.key === 'a3.soldout')
  const priced = r.notices.find((n) => n.key === 'a3.price-changed')

  return (
    <div className="flex min-h-full flex-col">
      <TopAppBar title={copy.a3.title} onBack={back} />

      <div className="flex flex-1 flex-col gap-4 px-4 pb-4">
        {r.status === 'late' ? (
          /* Past the cut-off: nothing to buy. Point to what he owns instead (no dead end, Back still works). */
          <section className="rounded-l bg-secondary-container p-4 text-on-secondary-container" aria-live="polite">
            <p className="type-title-m flex items-center gap-2">
              <Icon name="event_busy" size="m" />
              {x.lateTitle}
            </p>
            <button
              type="button"
              onClick={() => navigate('/app/look')}
              className="type-body-l mt-2 min-h-touch text-left underline underline-offset-2"
            >
              {copy.a3.late}
            </button>
          </section>
        ) : (
          r.item && (
            <>
              {/* 1 · Delivery: the real date he needs, before Friday travel. No timer. */}
              <p className="type-title-m flex min-h-14 items-center gap-3 rounded-l bg-success-container px-4 py-3 text-on-success-container">
                <Icon name="local_shipping" size="m" className="shrink-0" />
                {x.delivery(formatDay(r.arrives ?? r.item.product.arrives), weekdayOf(look.event.travelDate))}
              </p>

              {/* 2 · What changed since he last looked (sold-out swap; re-check on Pay). */}
              {(swapped || rechecked) && (
                <div className="flex flex-col gap-2" aria-live="polite">
                  {swapped && (
                    <p className="type-body-m flex gap-3 rounded-l bg-primary-container p-4 text-on-primary-container">
                      <Icon name="swap_horiz" size="m" className="shrink-0" />
                      {noticeText(swapped)}
                    </p>
                  )}
                  {rechecked && (
                    <p className="type-body-m flex gap-3 rounded-l bg-primary-container p-4 text-on-primary-container">
                      <Icon name="refresh" size="m" className="shrink-0" />
                      {x.recheck}
                    </p>
                  )}
                </div>
              )}

              {/* 3 · The one new piece. */}
              <section aria-label={x.item(r.item.product.id, r.item.size, r.item.product.brand, r.item.price)}>
                <div className="flex items-center gap-4">
                  <img
                    {...packshotSrc(r.item.product.id)}
                    sizes={SIZES.thumb}
                    width={80}
                    height={80}
                    {...LAZY_LOAD}
                    alt={x.packshotAlt(x.itemName(r.item.product.id))}
                    className="size-20 shrink-0 rounded-m bg-surface-container object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="type-title-m text-on-surface">{x.itemName(r.item.product.id)}</p>
                    <p className="type-body-m text-on-surface-variant">{x.itemMeta(r.item.size, r.item.product.brand)}</p>
                  </div>
                  <p className="type-title-m tabular-nums text-on-surface">{formatINR(r.item.price)}</p>
                </div>
              </section>

              {/* 4 · Already his: shown, never added (QA B7, B8). */}
              <section aria-label={x.ownedAria}>
                <h2 className="type-label-l text-on-surface-variant">{x.ownedTitle}</h2>
                <ul className="mt-2 flex flex-col gap-2">
                  {r.excludedOwned.map((o) => (
                    <li key={o.id} className="flex min-h-touch items-center gap-4">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-m bg-surface-container text-on-surface-variant">
                        <Icon name={OWNED_ICON[o.id] ?? 'checkroom'} size="m" />
                      </span>
                      <p className="type-body-l min-w-0 flex-1 text-on-surface">{x.owned[o.id] ?? o.name}</p>
                      <Icon name="check_circle" size="m" fill className="shrink-0 text-success" />
                    </li>
                  ))}
                </ul>
              </section>

              {/* 5 · Seller, as text (no logos). */}
              <p className="type-body-m flex items-center gap-3 text-on-surface-variant">
                <Icon name="storefront" size="m" className="shrink-0" />
                <span>
                  <span className="block text-on-surface">{copy.a3.seller}</span>
                  {x.sellerNote}
                </span>
              </p>

              {/* 6 · Opt-in reminder, off by default. */}
              <Checkbox
                label={copy.a3.remind}
                checked={s.remindMe}
                onChange={(v) => dispatch({ type: 'setRemindMe', value: v })}
              />
            </>
          )
        )}
      </div>

      {r.canPay && r.item && (
        <div className="sticky bottom-0 bg-surface px-4 pb-3 pt-3 shadow-e3">
          {priced && (
            <p className="type-body-m mb-3 flex gap-3 rounded-l bg-primary-container p-3 text-on-primary-container" aria-live="polite">
              <Icon name="sell" size="m" className="shrink-0" />
              {noticeText(priced)}
            </p>
          )}
          <p className="type-title-m mb-3 flex justify-between text-on-surface">
            <span>{x.totalLabel}</span>
            <span className="tabular-nums">{formatINR(r.total)}</span>
          </p>
          <Button fullWidth onClick={onPay}>
            {x.cta(r.total)}
          </Button>
        </div>
      )}

      <UpiSheetMock open={upi} amount={r.total} onClose={() => setUpi(false)} onPaid={onPaid} />
    </div>
  )
}

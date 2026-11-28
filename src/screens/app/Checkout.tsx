import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button, Icon, RadioRow, Snackbar, Switch, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import look from '../../data/look.json'
import { recheck, seenOf, type CheckoutNotice } from '../../logic/checkout'
import { formatINR } from '../../logic/money'
import { formatDay, weekdayOf } from '../../logic/time'
import { dispatch, selectCheckout, selectGroup, useProto, useEnterApp } from '../../store/useProto'
import { UpiSheetMock } from '../mocks/UpiSheetMock'
import { RetailerSheet } from '../shared/RetailerSheet'
import { LAZY_LOAD, SIZES, packshotSrc } from '../shared/images'

const x = copy.a3Extra
const rt = copy.retailer

const noticeText = (n: CheckoutNotice) =>
  n.key === 'a3.price-changed'
    ? x.priceChanged(n.from, n.to)
    : n.key === 'a3.soldout'
      ? x.soldout(x.colourOf(n.from.id), look.user.size)
      : copy.a3.late

/**
 * A3 · Checkout. Delivery first (the real cut-off, no countdown), then what changed, the one new piece, what he
 * already owns (not added), the seller as text, the opt-in reminder, total and Pay. Price and stock are checked
 * again on Pay: if anything moved since he looked, he sees the new total before any payment step.
 * Sold out never swaps for him: the people he asked voted on the maroon, so he picks another (or asks again); Pay waits.
 */
export function Checkout() {
  const navigate = useNavigate()
  const s = useProto()
  useEnterApp()
  const r = selectCheckout(s)
  const [seen, setSeen] = useState(() => seenOf(r))
  const [rechecked, setRechecked] = useState(false)
  const [upi, setUpi] = useState(false)
  const [handoff, setHandoff] = useState(false)
  /** "Not in this demo" for the simulated account change and the Myntra hand-off. No timer: the next action clears it. */
  const [snack, setSnack] = useState(false)

  if (s.purchased) return <Navigate to="/app/ordered" replace />

  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/lock/2')
  }

  const onPay = () => {
    setSnack(false)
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

  const soldOut = r.notices.find((n): n is Extract<CheckoutNotice, { key: 'a3.soldout' }> => n.key === 'a3.soldout')
  const priced = r.notices.find((n) => n.key === 'a3.price-changed')

  return (
    <div className="flex min-h-full flex-col bg-surface">
      <TopAppBar title={copy.a3.title} onBack={back} />

      <div className="flex flex-1 flex-col">
        {r.status === 'late' ? (
          /* Past the cut-off: nothing to buy. Point to what he owns instead (no dead end, Back still works). */
          <section className="px-4 pt-2" aria-live="polite">
            <p className="type-title-m flex items-center gap-2 text-on-surface">
              <Icon name="event_busy" size="m" className="text-accent" />
              {x.lateTitle}
            </p>
            <button
              type="button"
              onClick={() => navigate('/app/look')}
              className="type-body-m mt-1 min-h-touch text-left text-accent underline underline-offset-2"
            >
              {copy.a3.late}
            </button>
          </section>
        ) : (
          <>
              {/* 1 · Delivery: the real date he needs, before Friday travel. No timer, no banner. */}
              {r.item && (
                <p className="type-body-m flex items-center gap-2 px-4 pb-3 text-on-surface">
                  <Icon name="local_shipping" size="m" className="shrink-0 text-success" />
                  {x.delivery(formatDay(r.arrives ?? r.item.product.arrives), weekdayOf(look.event.travelDate))}
                </p>
              )}

              {/* 2 · Sold out: he chooses; nothing is swapped for him. */}
              {soldOut && (
                <section aria-labelledby="soldout-title" className="border-t border-outline-variant pt-3" aria-live="polite">
                  <p id="soldout-title" className="type-title-m flex items-center gap-2 px-4 text-on-surface">
                    <Icon name="remove_circle_outline" size="m" className="shrink-0 text-accent" />
                    {noticeText(soldOut)}
                  </p>
                  <p className="type-label-m px-4 pt-1 font-normal text-on-surface-variant">{x.soldoutChoose}</p>
                  <div role="radiogroup" aria-labelledby="soldout-title" className="mt-1">
                    {soldOut.options.map((o) => (
                      <RadioRow
                        key={o.id}
                        name="soldout-option"
                        title={x.soldoutOption(o.id, o.price, formatDay(o.arrives))}
                        checked={r.item?.product.id === o.id}
                        onChange={() => dispatch({ type: 'swap', productId: o.id })}
                      />
                    ))}
                  </div>
                  <p className="type-label-m px-4 font-normal text-on-surface-variant">{x.soldoutVoted(selectGroup(s).chat, x.colourOf(soldOut.from.id))}</p>
                  <div className="px-1 pb-1">
                    <Button variant="text" size="s" icon="groups" onClick={() => navigate('/app/ask')}>
                      {x.soldoutAskAgain}
                    </Button>
                  </div>
                </section>
              )}

              {/* 3 · What changed since he last looked (re-check on Pay). */}
              {rechecked && (
                <p className="type-body-m mx-4 mb-3 flex gap-2 border-l-2 border-accent pl-3 text-on-surface" aria-live="polite">
                  <Icon name="refresh" size="m" className="shrink-0 text-accent" />
                  {x.recheck}
                </p>
              )}

              {/* 4 · The one new piece. */}
              {r.item && (
              <section
                aria-label={x.item(r.item.product.id, r.item.size, r.item.product.brand, r.item.price)}
                className="flex items-center gap-3 border-y border-outline-variant px-4 py-3"
              >
                <img
                  {...packshotSrc(r.item.product.id)}
                  sizes={SIZES.thumb}
                  width={56}
                  height={56}
                  {...LAZY_LOAD}
                  alt={x.packshotAlt(x.itemName(r.item.product.id))}
                  className="h-thumb-m w-thumb-m shrink-0 rounded-m bg-surface-container object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="type-title-m text-on-surface">{x.itemName(r.item.product.id)}</p>
                  <p className="type-label-m font-normal text-on-surface-variant">{x.itemMeta(r.item.size, r.item.product.brand)}</p>
                </div>
                <p className="type-price text-on-surface">{formatINR(r.item.price)}</p>
              </section>
              )}

              {/* 5 · Already his: one line, never added (QA B7, B8). */}
              <p className={`type-body-m flex min-h-row items-center gap-2 border-b border-outline-variant px-4 text-on-surface ${r.item ? '' : 'border-t'}`}>
                <Icon name="checkroom" size="m" className="shrink-0 text-on-surface-variant" />
                <span className="min-w-0 flex-1">
                  {x.ownedLine(r.excludedOwned.map((o) => o.id))}
                  <span className="sr-only"> ({x.ownedAria})</span>
                </span>
                <Icon name="check_circle" size="m" fill className="shrink-0 text-success" />
              </p>

              {/* 6 · Where it ships from: his Myntra account, linked once on the first order (Myntra sells). */}
              <div className="flex min-h-row items-center gap-2 border-b border-outline-variant pl-4 pr-1">
                <Icon name="home" size="m" className="shrink-0 text-on-surface-variant" />
                <p className="min-w-0 flex-1 py-2">
                  <span className="type-body-m block text-on-surface">{rt.account}</span>
                  <span className="type-label-m block font-normal text-on-surface-variant">{rt.accountSub}</span>
                </p>
                <Button variant="text" size="s" aria-label={rt.changeAria} onClick={() => setSnack(true)}>
                  {rt.change}
                </Button>
              </div>

              {/* 7 · Opt-in reminder, off by default. */}
              <Switch
                label={copy.a3.remind}
                checked={s.remindMe}
                onChange={(v) => dispatch({ type: 'setRemindMe', value: v })}
                className="min-h-row border-b border-outline-variant px-4"
              />

              {/* 8 · Seller, as text (no logos). */}
              <p className="type-label-m flex items-center gap-1 px-4 pt-3 font-normal text-on-surface-variant">
                <Icon name="storefront" size="s" className="shrink-0" />
                {copy.a3.seller} · {x.sellerNote}
              </p>
            </>
        )}
      </div>

      {r.status !== 'late' && (
        <div className="sticky bottom-0 bg-surface px-4 pb-2 pt-2 shadow-bar">
          <Snackbar open={snack} message={copy.a2Extra.notInDemo} className="pb-2" />
          {priced && (
            <p className="type-body-m mb-2 flex gap-2 border-l-2 border-accent pl-3 text-on-surface" aria-live="polite">
              <Icon name="sell" size="m" className="shrink-0 text-accent" />
              {noticeText(priced)}
            </p>
          )}
          <div className="flex items-center gap-3">
            {r.canPay && (
              <p className="shrink-0">
                <span className="type-label-m block font-normal text-on-surface-variant">{x.totalLabel}</span>
                <span className="type-price block text-on-surface">{formatINR(r.total)}</span>
              </p>
            )}
            <Button className="min-w-0 flex-1" onClick={onPay} disabled={!r.canPay}>
              {r.canPay ? x.cta(r.total) : x.ctaDisabled}
            </Button>
          </div>
          {/* Quiet fallback: the same item and size, finished in the Myntra app. */}
          {r.item && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setHandoff(true)}
                className="type-label-m min-h-touch px-2 font-normal text-on-surface-variant underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                {rt.handoffLink}
              </button>
            </div>
          )}
        </div>
      )}

      {r.item && (
        <RetailerSheet
          open={handoff}
          onClose={() => setHandoff(false)}
          title={rt.handoffTitle}
          lead={rt.handoffLead(x.itemName(r.item.product.id), r.item.size)}
          note={rt.handoffNote}
          cancelLabel={rt.stay}
          onOpen={() => {
            setHandoff(false)
            setSnack(true)
          }}
        />
      )}

      <UpiSheetMock open={upi} amount={r.total} onClose={() => setUpi(false)} onPaid={onPaid} />
    </div>
  )
}

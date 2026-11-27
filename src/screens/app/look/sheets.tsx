import type { IconName } from '../../../ds/iconNames'
import { useState } from 'react'
import { BottomSheet, Button, Chip, Icon, InfoRow } from '../../../ds'
import { copy } from '../../../data/copy'
import look from '../../../data/look.json'
import { illustrativeHistory } from '../../../logic/look'
import type { Product } from '../../../logic/types'
import { LAZY_LOAD, SIZES, packshotSrc } from '../../shared/images'
import { Sparkline } from './Sparkline'

type Base = { open: boolean; onClose: () => void }

/** A1w: rows answer "is it worth it?", then the honest cheaper rival and who earns. */
export function WorthSheet({ open, onClose, product }: Base & { product: Product }) {
  const r1 = look.valueAlternative
  return (
    <BottomSheet open={open} onClose={onClose} title={copy.worth.title}>
      <div className="-mx-4 flex flex-col">
        <InfoRow icon="sell" title={copy.a1Extra.worthPrice(product.price, product.store)} sub={copy.worth.priceSub} />
        <InfoRow icon="event" title={copy.worth.looks} sub={copy.worth.looksSub} />
        <div className="flex gap-4 px-4 py-2">
          <Icon name="trending_flat" className="shrink-0 pt-1 text-on-surface-variant" />
          <div className="min-w-0 flex-1">
            <p className="type-body-l text-on-surface">{copy.worth.trend}</p>
            <p className="type-body-m text-on-surface-variant">{copy.worth.trendSub}</p>
            <Sparkline points={illustrativeHistory(product)} price={product.price} />
          </div>
        </div>
        <div className="flex items-center gap-4 px-4 py-2">
          <img
            {...packshotSrc(r1.id)}
            sizes={SIZES.thumb}
            width={56}
            height={56}
            {...LAZY_LOAD}
            alt={copy.a1Extra.packshotAlt(r1.name)}
            className="h-14 w-14 shrink-0 rounded-s bg-surface-container object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="type-body-l text-on-surface">{copy.worth.alt}</p>
            <p className="type-body-m text-on-surface-variant">{copy.worth.altSub}</p>
          </div>
        </div>
      </div>
      <p className="type-body-m mt-3 text-on-surface-variant">{copy.worth.disclosure}</p>
      <Button fullWidth className="mt-4" onClick={onClose}>
        {copy.worth.ok}
      </Button>
    </BottomSheet>
  )
}

/** A1f: size from kept orders, fit by area, the honesty badge, and the way out if the render is wrong. */
export function FitSheet({ open, onClose, onNotMe }: Base & { onNotMe: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title={copy.fit.title}>
      <div className="flex items-center gap-3">
        <span
          className="type-title-l flex h-12 min-w-12 items-center justify-center rounded-m bg-primary-container px-3 text-on-primary-container"
          aria-label={copy.a1Extra.sizeAria}
        >
          {copy.fit.size}
        </span>
        <p className="type-body-m text-on-surface-variant">{copy.fit.sizeSub}</p>
      </div>
      <ul className="-mx-4 mt-2">
        {copy.fit.rows.map((r) => (
          <li key={r}>
            <InfoRow icon="straighten" title={r} />
          </li>
        ))}
      </ul>
      <p className="type-body-m mt-2 flex gap-3 rounded-m bg-secondary-container p-3 text-on-secondary-container">
        <Icon name="info" size="m" className="shrink-0 pt-px" />
        {copy.fit.badge}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Button variant="text" icon="person_alert" onClick={onNotMe}>
          {copy.fit.notMe}
        </Button>
        <Button onClick={onClose}>{copy.fit.ok}</Button>
      </div>
    </BottomSheet>
  )
}

type SwapProps = { onClose: () => void; current: string; onChoose: (id: string) => void }

/** A1s: three jackets as a radio group; Choose swaps (undoable from the snackbar), Cancel leaves it. */
export function SwapSheet({ open, ...rest }: Base & SwapProps) {
  return (
    <BottomSheet open={open} onClose={rest.onClose} title={copy.swap.title}>
      {/* The body mounts on each open, so the selection always starts at the current jacket. */}
      <SwapBody {...rest} />
    </BottomSheet>
  )
}

function SwapBody({ onClose, current, onChoose }: SwapProps) {
  const [sel, setSel] = useState(current)
  const products = look.products as Product[]
  return (
    <>
      <div role="radiogroup" aria-label={copy.swap.title} className="flex flex-col gap-2">
        {products.map((p) => {
          const c = copy.a1Extra.swapParts(p.id)
          const on = sel === p.id
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setSel(p.id)}
              className={`flex min-h-touch items-center gap-3 rounded-l p-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                on ? 'bg-secondary-container outline outline-2 -outline-offset-2 outline-primary' : 'bg-surface-container'
              }`}
            >
              <img
                {...packshotSrc(p.id)}
                sizes={SIZES.thumb}
                width={64}
                height={64}
                {...LAZY_LOAD}
                alt={copy.a1Extra.packshotAlt(p.name)}
                className="h-16 w-16 shrink-0 rounded-m object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="type-label-m block text-on-surface-variant">{c.label}</span>
                <span className="type-title-m block text-on-surface">{c.desc}</span>
                <span className="type-body-m block text-on-surface-variant">
                  {p.brand} · {c.price}
                </span>
              </span>
              <Icon name={on ? 'radio_button_checked' : 'radio_button_unchecked'} className={on ? 'text-primary' : 'text-on-surface-variant'} />
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="text" onClick={onClose}>
          {copy.a1Extra.cancel}
        </Button>
        <Button onClick={() => onChoose(sel)}>{copy.swap.cta}</Button>
      </div>
    </>
  )
}

const notMeIcons: IconName[] = ['face', 'accessibility_new', 'palette', 'more_horiz']

/** A1n: pick what looks off, then Fix it (regenerates and retires this preview). */
export function NotMeSheet({ open, onClose, onFix }: Base & { onFix: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title={copy.notMe.title}>
      <NotMeBody onClose={onClose} onFix={onFix} />
    </BottomSheet>
  )
}

function NotMeBody({ onClose, onFix }: { onClose: () => void; onFix: () => void }) {
  const [reason, setReason] = useState<string | null>(null)
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label={copy.notMe.title}>
        {copy.notMe.options.map((o, i) => (
          <Chip
            key={o}
            icon={reason === o ? 'check' : notMeIcons[i]}
            label={o}
            variant={reason === o ? 'tonal' : 'outlined'}
            selected={reason === o}
            onClick={() => setReason(o)}
          />
        ))}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="text" onClick={onClose}>
          {copy.a1Extra.cancel}
        </Button>
        <Button disabled={!reason} onClick={onFix}>
          {copy.notMe.cta}
        </Button>
      </div>
    </>
  )
}

import type { IconName } from '../../../ds/iconNames'
import { useState } from 'react'
import { BottomSheet, Button, Chip, Icon, InfoRow } from '../../../ds'
import { copy } from '../../../data/copy'
import look from '../../../data/look.json'
import { illustrativeHistory, type LookPart } from '../../../logic/look'
import type { Product } from '../../../logic/types'
import { LAZY_LOAD, SIZES, packshotSrc } from '../../shared/images'
import { Sparkline } from './Sparkline'

type Base = { open: boolean; onClose: () => void }

/** A1w: a compact list that answers "is it worth it?", then the honest cheaper rival and who earns. */
export function WorthSheet({ open, onClose, product }: Base & { product: Product }) {
  const r1 = look.valueAlternative
  return (
    <BottomSheet open={open} onClose={onClose} title={copy.worth.title}>
      <ul className="-mx-4">
        <li>
          <InfoRow icon="sell" title={copy.a1Extra.worthPrice(product.price, product.store)} sub={copy.worth.priceSub} divider />
        </li>
        <li>
          <InfoRow icon="event" title={copy.worth.looks} sub={copy.worth.looksSub} divider />
        </li>
        <li className="flex gap-3 border-b border-outline-variant px-4 py-2">
          <Icon name="trending_flat" size="m" className="mt-px shrink-0 text-on-surface-variant" />
          <div className="min-w-0 flex-1">
            <p className="type-body-m text-on-surface">{copy.worth.trend}</p>
            <p className="type-label-m font-normal text-on-surface-variant">{copy.worth.trendSub}</p>
            <Sparkline points={illustrativeHistory(product)} price={product.price} />
          </div>
        </li>
        <li>
          <InfoRow
            leading={
              <img
                {...packshotSrc(r1.id)}
                sizes={SIZES.thumb}
                width={40}
                height={40}
                {...LAZY_LOAD}
                alt={copy.a1Extra.packshotAlt(r1.name)}
                className="h-thumb-s w-thumb-s shrink-0 rounded-s bg-surface-container object-cover"
              />
            }
            title={copy.worth.alt}
            sub={copy.worth.altSub}
          />
        </li>
      </ul>
      <p className="type-label-m mt-2 font-normal text-on-surface-variant">{copy.worth.disclosure}</p>
      <Button fullWidth className="mt-2" onClick={onClose}>
        {copy.worth.ok}
      </Button>
    </BottomSheet>
  )
}

/** A1f: size chip from kept orders, fit by area in one list, the honesty note, and the way out if the render is wrong. */
export function FitSheet({ open, onClose, onNotMe }: Base & { onNotMe: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title={copy.fit.title}>
      <div className="flex items-center gap-3">
        <span
          className="type-title-m flex h-control min-w-control items-center justify-center rounded-full bg-primary px-3 text-on-primary"
          aria-label={copy.a1Extra.sizeAria}
        >
          {copy.fit.size}
        </span>
        <p className="type-body-m text-on-surface-variant">{copy.fit.sizeSub}</p>
      </div>
      <ul className="-mx-4 mt-2 border-t border-outline-variant">
        {copy.fit.rows.map((r) => {
          const [area, how] = r.split(' · ')
          return (
            <li key={r} className="type-body-m flex min-h-touch items-center justify-between border-b border-outline-variant px-4">
              <span className="text-on-surface-variant">{area}</span>
              <span className="text-on-surface">{how}</span>
            </li>
          )
        })}
      </ul>
      <p className="type-label-m mt-2 flex gap-1 font-normal text-on-surface-variant">
        <Icon name="info" size="s" className="shrink-0" />
        {copy.fit.badge}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2">
        <Button variant="text" icon="person_alert" onClick={onNotMe} className="-ml-3">
          {copy.fit.notMe}
        </Button>
        <Button onClick={onClose}>{copy.fit.ok}</Button>
      </div>
    </BottomSheet>
  )
}

/** Why this look: the stylist's reasoning for the event shown, then the other one. */
export function WhySheet({ open, onClose, part }: Base & { part: LookPart }) {
  const order: LookPart[] = part === 'sangeet' ? ['sangeet', 'wedding'] : ['wedding', 'sangeet']
  return (
    <BottomSheet open={open} onClose={onClose} title={copy.a1Extra.whyTitle}>
      <dl className="flex flex-col gap-3">
        {order.map((k) => (
          <div key={k}>
            <dt className="type-label-m text-on-surface-variant">{copy.a1Extra.whyParts[k]}</dt>
            <dd className="type-body-m mt-px text-on-surface">{copy.a1.why[k]}</dd>
          </div>
        ))}
      </dl>
      <p className="type-label-m mt-3 flex items-center gap-1 font-normal text-on-surface-variant">
        <Icon name="auto_awesome" size="s" fill />
        {copy.a1Extra.styledBy}
      </p>
    </BottomSheet>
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

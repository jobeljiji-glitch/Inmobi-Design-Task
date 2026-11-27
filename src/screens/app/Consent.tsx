import { useId, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Icon, Switch, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import { isOptedIn } from '../../logic/eligibility'
import type { Consent as ConsentT } from '../../logic/types'
import { dispatch, useProto } from '../../store/useProto'

const KEYS: (keyof ConsentT)[] = ['photo', 'calendar', 'orders']

/** "Your photo: to show looks on you. …" → title "Your photo", purpose "To show looks on you. …" */
const split = (s: string) => {
  const i = s.indexOf(':')
  const rest = s.slice(i + 1).trim()
  return { title: s.slice(0, i), purpose: rest.charAt(0).toUpperCase() + rest.slice(1) }
}

function PermissionCard({ i, k }: { i: number; k: keyof ConsentT }) {
  const on = useProto((s) => s.settings.consent[k])
  const [open, setOpen] = useState(false)
  const detailId = useId()
  const { title, purpose } = split(copy.a0.items[i])
  return (
    <li className="rounded-l bg-surface-container-low px-4 pb-2 pt-3">
      <div className="flex items-start gap-4">
        <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
          <Icon name={copy.a0Extra.icons[i]} size="m" />
        </span>
        <div className="min-w-0 flex-1">
          <Switch label={title} checked={on} onChange={(v) => dispatch({ type: 'setConsent', patch: { [k]: v } })} className="py-0" />
          <p className="type-body-m text-on-surface-variant">{purpose}</p>
          {open && (
            <p id={detailId} className="type-body-m mt-2 text-on-surface">
              {copy.a0Extra.details[i]}
            </p>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailId}
            onClick={() => setOpen((o) => !o)}
            className="type-label-l -ml-2 mt-1 inline-flex min-h-touch items-center gap-1 rounded-full px-2 text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            {open ? copy.a0Extra.showLess : copy.a0Extra.learnMore}
            <Icon name={open ? 'expand_less' : 'expand_more'} size="m" />
          </button>
        </div>
      </div>
    </li>
  )
}

/**
 * A0: one-time opt-in. Three separate permissions, each its own switch; none is required to continue.
 * Without calendar + orders the stylist stays silent (lock.ts), without the photo the lock screen shows the flat-lay.
 */
export function Consent() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const settings = useProto((s) => s.settings)
  const fromSettings = new URLSearchParams(search).get('from') === 'settings'
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
  const back = () => (idx > 0 ? navigate(-1) : navigate(fromSettings ? '/app/settings' : '/'))
  const onContinue = () => (fromSettings ? back() : navigate('/lock/1'))

  return (
    <div className="flex min-h-full flex-col">
      <TopAppBar title={copy.a0.title} onBack={back} />
      <div className="flex flex-1 flex-col gap-4 px-4 pb-4">
        <p className="type-body-l text-on-surface-variant">{copy.a0Extra.intro}</p>
        <ul className="flex flex-col gap-3">
          {KEYS.map((k, i) => (
            <PermissionCard key={k} i={i} k={k} />
          ))}
        </ul>
      </div>
      <div className="sticky bottom-0 bg-surface px-4 pb-3 pt-3 shadow-e3 after:absolute after:inset-x-0 after:top-full after:h-gesture after:bg-surface after:content-['']">
        {!isOptedIn(settings) && (
          <p className="type-body-m flex gap-3 mb-3 rounded-l bg-secondary-container p-3 text-on-secondary-container" aria-live="polite">
            <Icon name="info" size="m" className="shrink-0" />
            {copy.a0Extra.needed}
          </p>
        )}
        <Button fullWidth onClick={onContinue}>
          {copy.a0.cta}
        </Button>
      </div>
    </div>
  )
}

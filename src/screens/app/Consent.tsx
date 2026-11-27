import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BottomSheet, Button, Icon, IconButton, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import { isOptedIn } from '../../logic/eligibility'
import type { Consent as ConsentT } from '../../logic/types'
import { dispatch, useProto } from '../../store/useProto'

const KEYS: (keyof ConsentT)[] = ['photo', 'calendar', 'orders']

/**
 * "Your photo: to show looks on you. Processed securely, …" → title "Your photo", purpose "To show looks on you."
 * (one line on the row) and the rest, which opens with the details in the Learn more sheet.
 */
const split = (s: string) => {
  const i = s.indexOf(':')
  const rest = s.slice(i + 1).trim()
  const sentence = rest.charAt(0).toUpperCase() + rest.slice(1)
  const end = sentence.indexOf('. ')
  return {
    title: s.slice(0, i),
    purpose: end < 0 ? sentence : sentence.slice(0, end + 1),
    more: end < 0 ? '' : sentence.slice(end + 2),
  }
}

/** One permission: 24 dp icon, title, one-line purpose, info button, switch. The row's label toggles the switch. */
function PermissionRow({ i, k, onInfo }: { i: number; k: keyof ConsentT; onInfo: () => void }) {
  const on = useProto((s) => s.settings.consent[k])
  const { title, purpose } = split(copy.a0.items[i])
  const id = `consent-${k}`
  return (
    <li className="flex min-h-row items-center gap-3 border-b border-outline-variant py-2 pl-4 pr-4 last:border-b-0">
      <Icon name={copy.a0Extra.icons[i]} className="shrink-0 text-on-surface-variant" />
      <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
        <span className="type-body-m block font-medium text-on-surface">{title}</span>
        <span id={`${id}-purpose`} className="type-label-m block font-normal text-on-surface-variant">
          {purpose}
        </span>
      </label>
      <IconButton icon="info" aria-label={copy.a0Extra.learnMoreAria(title)} onClick={onInfo} />
      <span className="relative flex h-touch shrink-0 items-center">
        <input
          id={id}
          type="checkbox"
          role="switch"
          aria-label={title}
          aria-describedby={`${id}-purpose`}
          checked={on}
          onChange={(e) => dispatch({ type: 'setConsent', patch: { [k]: e.target.checked } })}
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none flex h-8 w-[3.25rem] items-center rounded-full px-1 transition-colors duration-short ease-standard ${
            on ? 'bg-primary' : 'border-2 border-outline bg-surface-container-high'
          }`}
        >
          <span
            className={`flex items-center justify-center rounded-full transition-all duration-short ease-standard ${
              on ? 'ml-auto h-6 w-6 bg-on-primary text-primary' : 'ml-0 h-4 w-4 bg-outline'
            }`}
          >
            {on && <Icon name="check" size="s" />}
          </span>
        </span>
      </span>
    </li>
  )
}

/**
 * A0: one-time opt-in. Three separate permissions, each its own switch; none is required to continue. Everything fits
 * at 360 × 800 without scrolling; the longer explanation of each sits behind its info button (a sheet).
 * Without calendar + orders the stylist stays silent (lock.ts), without the photo the lock screen shows the flat-lay.
 */
export function Consent() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const settings = useProto((s) => s.settings)
  const [info, setInfo] = useState<number | null>(null)
  const fromSettings = new URLSearchParams(search).get('from') === 'settings'
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
  const back = () => (idx > 0 ? navigate(-1) : navigate(fromSettings ? '/app/settings' : '/'))
  const onContinue = () => (fromSettings ? back() : navigate('/lock/1'))
  const detail = info === null ? null : split(copy.a0.items[info])

  return (
    <div className="flex min-h-full flex-col bg-surface">
      <TopAppBar title={copy.a0.title} onBack={back} />
      <div className="flex-1">
        <p className="type-body-m px-4 pb-2 text-on-surface-variant">{copy.a0Extra.intro}</p>
        <ul>
          {KEYS.map((k, i) => (
            <PermissionRow key={k} i={i} k={k} onInfo={() => setInfo(i)} />
          ))}
        </ul>
      </div>
      <div className="sticky bottom-0 bg-surface px-4 pt-1 shadow-bar after:absolute after:inset-x-0 after:top-full after:h-gesture after:bg-surface after:content-['']">
        {!isOptedIn(settings) && (
          <p className="type-label-m flex gap-1 pt-2 font-normal text-on-surface-variant" aria-live="polite">
            <Icon name="info" size="s" className="shrink-0 text-accent" />
            {copy.a0Extra.needed}
          </p>
        )}
        <Button fullWidth onClick={onContinue}>
          {copy.a0.cta}
        </Button>
      </div>

      <BottomSheet open={info !== null} onClose={() => setInfo(null)} title={detail?.title ?? ''}>
        {info !== null && detail && (
          <>
            <p className="type-body-m text-on-surface">
              {detail.purpose} {detail.more}
            </p>
            <p className="type-body-m mt-2 text-on-surface-variant">{copy.a0Extra.details[info]}</p>
            <Button fullWidth className="mt-3" onClick={() => setInfo(null)}>
              {copy.worth.ok}
            </Button>
          </>
        )}
      </BottomSheet>
    </div>
  )
}

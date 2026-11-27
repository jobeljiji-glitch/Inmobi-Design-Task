import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import look from '../data/look.json'
import { Button, Icon, Switch } from '../ds'
import type { EdgeFlags } from '../logic/types'
import { dispatch, selectVoted, useProto } from '../store/useProto'
import { pageScreens, phoneScreens } from './screens'

/** Reviewer-only labels (outside the phone, not product copy). */
const edgeLabels: Record<keyof EdgeFlags, { label: string; sub: string }> = {
  priceChanged: { label: 'Price changed', sub: 'Checkout: ₹1,699 → ₹1,759' },
  soldOut: { label: 'Sold out in L', sub: 'Checkout swaps to the closest match' },
  cutOffPassed: { label: 'Delivery cut-off passed', sub: 'Nothing arrives before Friday' },
  familyTryAnother: { label: 'Family says try another', sub: 'Simulated votes come back "Try another"' },
  ownedWorks: { label: 'Something he owns works', sub: 'Look hub: "No need to buy" banner' },
}

const FAMILY_IDS = look.family.map((f) => f.id)

/**
 * "Simulate votes": 0 → 2 of 3 → 3 of 3 over 1.5 s (respects the try-another edge), then a link to LS2.
 * Reviewer-only demo control, outside the phone; the timers never appear in product UI.
 */
function FamilyVotes() {
  const voted = useProto(selectVoted)
  const total = FAMILY_IDS.length
  const [running, setRunning] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const simulate = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    setRunning(true)
    dispatch({ type: 'simulateFamilyVotes', memberIds: [] })
    timers.current = [
      window.setTimeout(() => dispatch({ type: 'simulateFamilyVotes', memberIds: FAMILY_IDS.slice(0, 2) }), 750),
      window.setTimeout(() => {
        dispatch({ type: 'simulateFamilyVotes', memberIds: FAMILY_IDS })
        setRunning(false)
      }, 1500),
    ]
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 rounded-m bg-surface-container-low p-4">
      <Button variant="tonal" icon="how_to_vote" onClick={simulate} disabled={running}>
        Simulate votes
      </Button>
      <span className="type-body-m tabular-nums text-on-surface-variant" aria-live="polite">
        {voted} of {total} voted
      </span>
      {voted === total && !running && (
        <Link
          to="/lock/2"
          className="type-label-l inline-flex h-touch items-center gap-2 rounded-full bg-primary px-6 text-on-primary"
        >
          <Icon name="lock" size="m" />
          Go to lock screen (Mon)
        </Link>
      )}
    </div>
  )
}

/** R0: reviewer start, outside the phone frame: start, jump list, edge states, reset. */
export function ReviewerStart() {
  const edges = useProto((s) => s.edges)
  const hidePhoto = useProto((s) => s.settings.hidePhoto)
  return (
    <div className="min-h-full bg-surface px-4 py-8 text-on-surface">
      <div className="mx-auto max-w-[560px]">
        <p className="type-label-m text-on-surface-variant">InMobi / Glance UX case study · prototype</p>
        <h1 className="type-display-s mt-2">Glance AI Stylist</h1>
        <p className="type-body-l mt-2 text-on-surface-variant">One new piece, for the moment.</p>
        <Link
          to="/lock/1"
          className="type-label-l mt-6 inline-flex h-touch items-center gap-2 rounded-full bg-primary px-6 text-on-primary"
        >
          <Icon name="play_arrow" size="m" />
          Start prototype
        </Link>

        <h2 className="type-title-m mt-8">Edge states</h2>
        <div className="mt-2 flex flex-col rounded-m bg-surface-container-low px-4">
          {(Object.keys(edgeLabels) as (keyof EdgeFlags)[]).map((k) => (
            <Switch
              key={k}
              label={edgeLabels[k].label}
              sub={edgeLabels[k].sub}
              checked={edges[k] ?? false}
              onChange={(value) => dispatch({ type: 'setEdge', edge: k, value })}
            />
          ))}
          <Switch
            label="Hide my photo"
            sub="Lock screen, A2 and the vote page show the jacket only"
            checked={hidePhoto}
            onChange={(value) => dispatch({ type: 'setSettings', patch: { hidePhoto: value } })}
          />
        </div>
        <Button variant="outlined" icon="restart_alt" className="mt-3" onClick={() => dispatch({ type: 'reset' })}>
          Reset prototype
        </Button>

        <h2 className="type-title-m mt-8">Family votes</h2>
        <FamilyVotes />

        <h2 className="type-title-m mt-8">Jump to a screen</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {[...phoneScreens, ...pageScreens].map((s) => (
            <li key={s.path}>
              <Link
                to={s.path}
                className="flex min-h-touch items-center gap-3 rounded-m bg-surface-container-low px-4 py-2 hover:bg-surface-container"
              >
                <span className="type-label-m w-10 shrink-0 text-primary">{s.id}</span>
                <span className="type-body-m flex-1">{s.name}</span>
                <code className="type-label-m shrink-0 text-on-surface-variant">#{s.path}</code>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

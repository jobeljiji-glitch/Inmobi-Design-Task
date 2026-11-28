import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Icon, Switch } from '../ds'
import type { EdgeFlags } from '../logic/types'
import { dispatch, productById, selectGroup, selectVoted, useProto } from '../store/useProto'
import { pageScreens, phoneScreens, type ScreenDef } from './screens'

/** Reviewer-only labels (outside the product, not product copy). */
const edgeLabels: Record<keyof EdgeFlags, { label: string; sub: string }> = {
  priceChanged: { label: 'Price changed', sub: 'Checkout: ₹1,699 → ₹1,759' },
  soldOut: { label: 'Sold out in L', sub: 'Checkout: maroon gone, he picks another' },
  cutOffPassed: { label: 'Delivery cut-off passed', sub: 'Nothing arrives before Friday' },
  familyTryAnother: { label: 'They say try another', sub: 'Simulated votes come back "Try another"' },
  ownedWorks: { label: 'Something he owns works', sub: 'Look hub: "No need to buy" banner' },
}

/** The members of the group he asks on A2 (family by default). */
const askedIds = () => selectGroup(useProto.getState()).members

const setupLabel: Record<NonNullable<ScreenDef['setup']>, string> = {
  ls2: '(sets up votes)',
  ls3: '(sets up order + reminder)',
}

/** LS2 / LS3 are gated (votes; order + reminder): set that up before the jump, so it never lands on an empty lock. */
const prepare = (setup: ScreenDef['setup']) => {
  if (setup === 'ls2') dispatch({ type: 'prepareJump', to: 'ls2', memberIds: askedIds() })
  if (setup === 'ls3') {
    const s = useProto.getState()
    dispatch({ type: 'prepareJump', to: 'ls3', productId: s.swapChoice, price: productById(s.swapChoice).price })
  }
}

/**
 * "Simulate votes" from the group he asks: 0 → most → all over 1.5 s (respects the try-another edge), then a link to LS2.
 * Reviewer-only demo control; the timers never appear in product UI.
 */
function SimulatedVotes({ onNavigate }: { onNavigate?: () => void }) {
  const voted = useProto(selectVoted)
  const total = useProto(selectGroup).members.length
  const [running, setRunning] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const simulate = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    setRunning(true)
    const ids = askedIds()
    dispatch({ type: 'simulateVotes', memberIds: [] })
    timers.current = [
      window.setTimeout(() => dispatch({ type: 'simulateVotes', memberIds: ids.slice(0, Math.floor(ids.length / 2) + 1) }), 750),
      window.setTimeout(() => {
        dispatch({ type: 'simulateVotes', memberIds: ids })
        setRunning(false)
      }, 1500),
    ]
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 rounded-m bg-surface-container p-4">
      <Button variant="tonal" icon="how_to_vote" onClick={simulate} disabled={running}>
        Simulate votes
      </Button>
      <span className="type-body-m tabular-nums text-on-surface-variant" aria-live="polite">
        {voted} of {total} voted
      </span>
      {voted === total && !running && (
        <Link
          to="/lock/2"
          onClick={onNavigate}
          className="type-label-l inline-flex h-touch items-center gap-2 rounded-full bg-primary px-6 text-on-primary"
        >
          <Icon name="lock" size="m" />
          Go to lock screen (Mon)
        </Link>
      )}
    </div>
  )
}

type Props = {
  /** Shown beside (or over) the phone: Reset also returns to LS1. */
  inFrame?: boolean
  /** Called after any navigation, so the phone sheet can close. */
  onNavigate?: () => void
  /** The sheet supplies its own title. */
  hideTitle?: boolean
}

/** R0 reviewer controls: Start, edge states, privacy modes, simulated votes, Reset, jump list. */
export function ReviewerPanel({ inFrame = false, onNavigate, hideTitle = false }: Props) {
  const navigate = useNavigate()
  const edges = useProto((s) => s.edges)
  const settings = useProto((s) => s.settings)

  const reset = () => {
    dispatch({ type: 'reset' })
    if (inFrame) {
      navigate('/lock/1')
      onNavigate?.()
    }
  }

  return (
    <div className="text-on-surface">
      {!hideTitle && (
        <>
          <p className="type-label-m text-on-surface-variant">InMobi / Glance UX case study</p>
          <h1 className={`${inFrame ? 'type-headline-s' : 'type-display-s'} mt-2`}>Glance AI Stylist: prototype</h1>
          <p className="type-body-l mt-2 text-on-surface-variant">One new piece, for the moment.</p>
        </>
      )}
      <div className={`flex flex-wrap gap-3 ${hideTitle ? '' : 'mt-6'}`}>
        <Link
          to="/lock/1"
          onClick={onNavigate}
          className="type-label-l inline-flex h-touch items-center gap-2 rounded-full bg-primary px-6 text-on-primary"
        >
          <Icon name="play_arrow" size="m" />
          Start prototype
        </Link>
        <Link
          to="/case"
          onClick={onNavigate}
          className="type-label-l inline-flex h-touch items-center gap-2 rounded-full bg-secondary-container px-6 text-on-secondary-container"
        >
          <Icon name="menu_book" size="m" />
          Read the case study
        </Link>
        <Button variant="outlined" icon="restart_alt" onClick={reset}>
          Reset
        </Button>
      </div>

      <h2 className="type-title-m mt-8">Edge states</h2>
      <div className="mt-2 flex flex-col rounded-m bg-surface-container px-4">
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
          label="Decides alone (no asking first)"
          sub="Look hub leads with Buy; Get opinions is secondary"
          checked={settings.decisionStyle === 'decidesAlone'}
          onChange={(value) => dispatch({ type: 'setSettings', patch: { decisionStyle: value ? 'decidesAlone' : 'asksFirst' } })}
        />
        <Switch
          label="Hide my photo"
          sub="Lock screen, A2 and the vote page show the jacket only"
          checked={settings.hidePhoto}
          onChange={(value) => dispatch({ type: 'setSettings', patch: { hidePhoto: value } })}
        />
        <Switch
          label="Show me less"
          sub="Lock screens show the small pill, not the card"
          checked={settings.showMode === 'less'}
          onChange={(value) => dispatch({ type: 'setSettings', patch: { showMode: value ? 'less' : 'moments' } })}
        />
      </div>

      <h2 className="type-title-m mt-8">Votes</h2>
      <SimulatedVotes onNavigate={onNavigate} />

      <h2 className="type-title-m mt-8">Jump to a screen</h2>
      <ul className="mt-2 flex flex-col gap-2">
        {[...phoneScreens, ...pageScreens].map((s) => (
          <li key={s.path}>
            <Link
              to={s.path}
              onClick={() => {
                prepare(s.setup)
                onNavigate?.()
              }}
              className="flex min-h-touch items-center gap-3 rounded-m bg-surface-container px-4 py-2 hover:bg-surface-container-high"
            >
              <span className="type-label-m w-10 shrink-0 text-primary">{s.id}</span>
              <span className="type-body-m flex-1">
                {s.name}
                {s.setup && <span className="text-on-surface-variant"> {setupLabel[s.setup]}</span>}
              </span>
              {!inFrame && <code className="type-label-m shrink-0 text-on-surface-variant">#{s.path}</code>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

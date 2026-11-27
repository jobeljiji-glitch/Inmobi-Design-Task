import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Icon, InfoRow, RadioRow, Switch, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import type { ShowMode } from '../../logic/types'
import { dispatch, useProto } from '../../store/useProto'

const MODES: ShowMode[] = ['moments', 'less', 'off']

/** Section label: 12 medium, the M3 list subheader. */
function Subheader({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="type-label-m px-4 pb-1 pt-4 text-on-surface-variant">
      {children}
    </h2>
  )
}

/**
 * A5: Glance AI settings, as an M3 list. "Show on lock screen" is a radio list (title + one-line description), so the
 * kit labels never wrap. Reached from the A1 overflow and from the long-press "Turn off on lock screen", which arrives
 * with ?focus=off: Off gets focus and a hint, but nothing changes until he chooses (never silently off).
 */
export function Settings() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const focusOff = new URLSearchParams(search).get('focus') === 'off'
  const settings = useProto((s) => s.settings)
  const off = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!focusOff) return
    const id = window.requestAnimationFrame(() => off.current?.focus())
    return () => window.cancelAnimationFrame(id)
  }, [focusOff])

  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
  const back = () => (idx > 0 ? navigate(-1) : navigate('/app/look'))

  return (
    <div className="flex min-h-full flex-col bg-surface">
      <TopAppBar title={copy.a5Extra.title} onBack={back} />

      <section aria-labelledby="a5-show">
        <Subheader id="a5-show">{copy.a5.showLabel}</Subheader>
        <div role="radiogroup" aria-labelledby="a5-show">
          {MODES.map((m, i) => (
            <RadioRow
              key={m}
              ref={m === 'off' ? off : undefined}
              name="show-mode"
              title={copy.a5.show[i]}
              description={copy.a5Extra.modeHint[m]}
              checked={settings.showMode === m}
              onChange={() => dispatch({ type: 'setSettings', patch: { showMode: m } })}
              divider={i < MODES.length - 1}
            />
          ))}
        </div>
        {focusOff && settings.showMode !== 'off' && (
          <p className="type-label-m flex gap-1 px-4 pt-2 font-normal text-on-surface-variant" aria-live="polite">
            <Icon name="info" size="s" className="shrink-0 text-accent" />
            {copy.a5Extra.focusOff}
          </p>
        )}
      </section>

      <section aria-labelledby="a5-photo" className="mt-2">
        <Subheader id="a5-photo">{copy.a5Extra.lockSection}</Subheader>
        <Switch
          label={copy.a5.hide}
          checked={settings.hidePhoto}
          onChange={(v) => dispatch({ type: 'setSettings', patch: { hidePhoto: v } })}
          className="min-h-row border-b border-outline-variant px-4"
        />
        <Switch
          label={copy.a5.quiet}
          checked={settings.quietHours}
          onChange={(v) => dispatch({ type: 'setSettings', patch: { quietHours: v } })}
          className="min-h-row px-4"
        />
      </section>

      <section aria-labelledby="a5-privacy" className="mt-2">
        <Subheader id="a5-privacy">{copy.a5Extra.privacy}</Subheader>
        <InfoRow
          icon="shield_person"
          title={copy.a5Extra.dataTitle}
          sub={copy.a5.data}
          onClick={() => navigate('/app/consent?from=settings')}
        />
      </section>
    </div>
  )
}

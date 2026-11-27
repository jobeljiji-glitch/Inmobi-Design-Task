import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Icon, InfoRow, Segmented, Switch, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import type { ShowMode } from '../../logic/types'
import { dispatch, useProto } from '../../store/useProto'

const MODES: ShowMode[] = ['moments', 'less', 'off']
const label = (m: ShowMode) => copy.a5.show[MODES.indexOf(m)]
const modeOf = (l: string) => MODES[(copy.a5.show as readonly string[]).indexOf(l)] ?? 'moments'

/**
 * A5: Glance AI settings. Reached from the A1 overflow and from the long-press "Turn off on lock screen",
 * which arrives with ?focus=off: Off gets focus and a hint, but nothing changes until he chooses (never silently off).
 */
export function Settings() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const focusOff = new URLSearchParams(search).get('focus') === 'off'
  const settings = useProto((s) => s.settings)
  const group = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!focusOff) return
    const id = window.requestAnimationFrame(() =>
      group.current?.querySelectorAll<HTMLElement>('[role="radio"]')[MODES.indexOf('off')]?.focus(),
    )
    return () => window.cancelAnimationFrame(id)
  }, [focusOff])

  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
  const back = () => (idx > 0 ? navigate(-1) : navigate('/app/look'))

  return (
    <div className="flex min-h-full flex-col">
      <TopAppBar title={copy.a5Extra.title} onBack={back} />
      <div className="flex flex-col gap-6 px-4 pb-6">
        <section aria-labelledby="a5-show">
          <h2 id="a5-show" className="type-title-m text-on-surface">
            {copy.a5.showLabel}
          </h2>
          <div ref={group} className="mt-3">
            <Segmented
              label={copy.a5.showLabel}
              options={copy.a5.show}
              value={label(settings.showMode)}
              onChange={(l) => dispatch({ type: 'setSettings', patch: { showMode: modeOf(l) } })}
            />
          </div>
          <p className="type-body-m mt-2 text-on-surface-variant" aria-live="polite">
            {copy.a5Extra.modeHint[settings.showMode]}
          </p>
          {focusOff && settings.showMode !== 'off' && (
            <p className="type-body-m mt-3 flex gap-3 rounded-l bg-secondary-container p-4 text-on-secondary-container">
              <Icon name="info" size="m" className="shrink-0" />
              {copy.a5Extra.focusOff}
            </p>
          )}
        </section>

        <section className="flex flex-col">
          <Switch
            label={copy.a5.hide}
            checked={settings.hidePhoto}
            onChange={(v) => dispatch({ type: 'setSettings', patch: { hidePhoto: v } })}
          />
          <Switch
            label={copy.a5.quiet}
            checked={settings.quietHours}
            onChange={(v) => dispatch({ type: 'setSettings', patch: { quietHours: v } })}
          />
        </section>

        <section aria-labelledby="a5-privacy">
          <h2 id="a5-privacy" className="type-title-m text-on-surface">
            {copy.a5Extra.privacy}
          </h2>
          <InfoRow
            icon="shield_person"
            title={copy.a5Extra.dataTitle}
            sub={copy.a5.data}
            onClick={() => navigate('/app/consent?from=settings')}
            className="-mx-4 mt-1 w-[calc(100%+2rem)]"
          />
        </section>
      </div>
    </div>
  )
}

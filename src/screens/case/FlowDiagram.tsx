import { Icon } from '../../ds'
import { FLOW, LANES } from './content'

/** Right arrow on wide screens, down arrow when stacked. Decorative: the list order carries the sequence. */
function Arrow({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-6 w-6 shrink-0 text-outline ${className}`} aria-hidden="true" focusable="false">
      <path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * The selected workflow (BUILD_KIT §2) as an ordered list: Detect → … → Retire.
 * Each step names where it happens (icon + text, never colour alone) and its rule; branches are plain text.
 * Stacked with down arrows on a phone, a 5-column grid with right arrows from lg.
 */
export function FlowDiagram() {
  return (
    <div>
      <ul className="mb-4 flex flex-wrap gap-2" aria-label="Where each step happens">
        {Object.values(LANES).map((l) => (
          <li key={l.label} className="type-label-m inline-flex h-8 items-center gap-1 rounded-full bg-surface-container px-3 text-on-surface-variant">
            <Icon name={l.icon} size="s" />
            {l.label}
          </li>
        ))}
      </ul>
      <ol className="grid grid-cols-1 gap-0 lg:grid-cols-5 lg:gap-y-6">
        {FLOW.map((s, i) => {
          const lane = LANES[s.lane]
          const isLock = s.lane === 'lock'
          const last = i === FLOW.length - 1
          const endOfRow = (i + 1) % 5 === 0
          return (
            <li key={s.name} className="flex flex-col items-stretch lg:flex-row lg:items-center">
              <div
                className={`flex-1 rounded-l p-4 ${
                  isLock ? 'bg-inverse-surface text-inverse-on-surface' : 'bg-surface-container-low text-on-surface outline outline-1 -outline-offset-1 outline-outline-variant'
                } lg:min-h-[13rem]`}
              >
                <p className={`type-label-m flex items-center gap-1 ${isLock ? 'text-inverse-primary' : 'text-primary'}`}>
                  <span className="tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <Icon name={lane.icon} size="s" />
                  <span>{lane.label}</span>
                </p>
                <h3 className="type-title-m mt-1">{s.name}</h3>
                {s.when && <p className="type-label-m mt-1">{s.when}</p>}
                <p className="type-body-m mt-2">{s.rule}</p>
                {s.branch && (
                  <p className={`type-body-m mt-2 border-t pt-2 ${isLock ? 'border-inverse-primary' : 'border-outline-variant'}`}>
                    <span className="sr-only">Branch: </span>
                    {s.branch}
                  </p>
                )}
              </div>
              {!last && (
                <>
                  <Arrow className="mx-auto my-1 rotate-90 lg:hidden" />
                  {!endOfRow && <Arrow className="mx-1 hidden lg:block" />}
                </>
              )}
            </li>
          )
        })}
      </ol>
      <p className="type-body-m mt-4 text-on-surface-variant">Dark steps happen on the lock screen; light steps in the app, on the web or unseen on the phone.</p>
    </div>
  )
}

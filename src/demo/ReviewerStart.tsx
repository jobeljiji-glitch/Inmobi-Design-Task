import { Link } from 'react-router-dom'
import { pageScreens, phoneScreens } from './screens'

/** R0: reviewer start, outside the phone frame. Edge toggles and reset arrive with the store. */
export function ReviewerStart() {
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
          <span className="icon text-[20px]" aria-hidden="true">
            play_arrow
          </span>
          Start prototype
        </Link>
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

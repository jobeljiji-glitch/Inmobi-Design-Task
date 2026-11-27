import { Link } from 'react-router-dom'

type Props = { id: string; name: string; route: string }

/** Shared placeholder until each screen is built. */
export function Placeholder({ id, name, route }: Props) {
  return (
    <section className="flex min-h-full flex-col items-start gap-3 px-4 py-6">
      <span className="type-label-m rounded-full bg-secondary-container px-3 py-1 text-on-secondary-container">
        {id}
      </span>
      <h1 className="type-title-l text-on-surface">{name}</h1>
      <p className="type-body-m text-on-surface-variant">
        Placeholder · <code>#{route}</code>
      </p>
      <Link
        to="/"
        className="type-label-l mt-2 inline-flex h-touch items-center rounded-full px-4 text-primary outline outline-1 outline-outline"
      >
        Reviewer start
      </Link>
    </section>
  )
}

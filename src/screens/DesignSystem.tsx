import { Link } from 'react-router-dom'

const swatches = [
  'bg-primary',
  'bg-primary-container',
  'bg-secondary',
  'bg-secondary-container',
  'bg-surface-container',
  'bg-surface-container-high',
  'bg-on-surface',
  'bg-outline',
  'bg-success',
  'bg-error',
]

export function DesignSystem() {
  return (
    <div className="min-h-full bg-surface px-6 py-8 text-on-surface">
      <p className="type-label-m text-on-surface-variant">DS · placeholder</p>
      <h1 className="type-display-s mt-2">Design system</h1>
      <p className="type-body-l mt-3 text-on-surface-variant">
        Token check. Components arrive in prompt 02.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {swatches.map((c) => (
          <div key={c} className="flex w-20 flex-col items-center gap-1">
            <div className={`h-12 w-12 rounded-m outline outline-1 outline-outline-variant ${c}`} />
            <span className="type-label-m text-center text-on-surface-variant">{c.replace('bg-', '')}</span>
          </div>
        ))}
      </div>
      <p className="type-clock mt-6">7:42</p>
      <p className="mt-2 flex gap-3 text-[24px]" aria-hidden="true">
        <span className="icon">fingerprint</span>
        <span className="icon">checkroom</span>
        <span className="icon">more_vert</span>
      </p>
      <Link to="/" className="type-label-l mt-6 inline-flex h-touch items-center text-primary">
        Reviewer start
      </Link>
    </div>
  )
}

import { Link } from 'react-router-dom'

export function CaseStudy() {
  return (
    <div className="min-h-full bg-surface px-6 py-8 text-on-surface">
      <p className="type-label-m text-on-surface-variant">CASE · placeholder</p>
      <h1 className="type-display-s mt-2">Glance AI Stylist: case study</h1>
      <p className="type-body-l mt-3 text-on-surface-variant">Written in prompt 10.</p>
      <Link to="/" className="type-label-l mt-6 inline-flex h-touch items-center text-primary">
        Reviewer start
      </Link>
    </div>
  )
}

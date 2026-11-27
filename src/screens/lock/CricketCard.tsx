import { Button, Icon } from '../../ds'
import { copy } from '../../data/copy'

type Props = { onOpen: () => void }

/**
 * The second card in the Glance stack, to show the stylist is one card among many (QA A4). Same notification shell
 * as the stylist card, but not a stylist card: no "Styled by Glance AI", no menu. No photo, team names or logos.
 */
export function CricketCard({ onOpen }: Props) {
  const c = copy.lockExtra.cricket
  return (
    <article
      aria-roledescription="Glance card"
      aria-label={c.headline}
      className="w-full select-none rounded-xl border border-lock-card-border bg-lock-cricket py-2 pl-4 pr-2 text-lock-text"
    >
      <p className="type-card-meta flex items-center gap-1 pt-1 text-lock-text-muted">
        <Icon name="sports_cricket" size="s" className="text-lock-text" />
        {c.eyebrow.toLowerCase().replace(/\b[a-z]/g, (ch) => ch.toUpperCase())}
      </p>
      <div className="flex flex-wrap items-center gap-x-2">
        <div className="min-w-[8.5rem] flex-1 py-1">
          <h2 className="type-card-headline">{c.headline}</h2>
          <p className="sr-only">{c.sub}</p>
        </div>
        <Button surface="lock" variant="tonal" size="s" onClick={onOpen} className="shrink-0">
          {c.cta}
        </Button>
      </div>
    </article>
  )
}

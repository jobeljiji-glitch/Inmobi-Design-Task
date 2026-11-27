import { Button, Icon } from '../../ds'
import { copy } from '../../data/copy'

type Props = { onOpen: () => void }

/**
 * The second card in the Glance stack, to show the stylist is one card among many (QA A4).
 * Not a stylist card: no "Styled by Glance AI" chip, no ⋮ menu. No photo, no team names or logos:
 * a dark tonal gradient and a neutral icon.
 */
export function CricketCard({ onOpen }: Props) {
  const c = copy.lockExtra.cricket
  return (
    <article
      aria-roledescription="Glance card"
      aria-label={c.headline}
      className="w-full select-none rounded-xl border border-lock-card-border bg-lock-cricket p-5 text-lock-text"
    >
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="type-label-m tracking-wide text-lock-text-muted">{c.eyebrow}</p>
          <h2 className="type-headline-s mt-1">{c.headline}</h2>
          <p className="type-body-m mt-1 text-lock-text-muted">{c.sub}</p>
        </div>
        <span className="flex h-touch w-touch shrink-0 items-center justify-center rounded-full bg-lock-chip-bg">
          <Icon name="sports_cricket" />
        </span>
      </div>
      <div className="mt-4">
        <Button surface="lock" variant="tonal" onClick={onOpen}>
          {c.cta}
        </Button>
      </div>
    </article>
  )
}

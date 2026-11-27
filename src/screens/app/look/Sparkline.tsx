import { copy } from '../../../data/copy'
import { formatINR } from '../../../logic/money'

type Props = { points: number[]; price: number }

/**
 * Single-series 30-day sparkline: no axis, no legend (one series, the row title names it), 2 px line, end dot,
 * a direct price label at the end and an "Illustrative" tag. It is a picture of "steady", not data to inspect, so
 * it carries an aria-label instead of a hover layer.
 */
export function Sparkline({ points, price }: Props) {
  const w = 240
  const h = 40
  const pad = 6
  const min = Math.min(...points)
  const max = Math.max(...points)
  const span = max - min || 1
  const xy = points.map((p, i) => {
    const x = pad + (i * (w - pad * 2)) / (points.length - 1)
    const y = max === min ? h / 2 : pad + ((max - p) * (h - pad * 2)) / span
    return [x, y] as const
  })
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const [ex, ey] = xy[xy.length - 1]

  return (
    <figure className="mt-1 flex flex-col gap-1" role="img" aria-label={copy.a1Extra.sparkAria(price)}>
      <div className="flex items-center gap-3">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-10 min-w-0 flex-1" preserveAspectRatio="none" aria-hidden="true">
          <path d={d} className="fill-none stroke-primary" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <circle cx={ex} cy={ey} r={4} className="fill-primary stroke-surface-container-low" strokeWidth={2} />
        </svg>
        <span className="type-label-l shrink-0 tabular-nums text-on-surface">{formatINR(points[points.length - 1])}</span>
      </div>
      <figcaption className="flex items-center gap-2" aria-hidden="true">
        <span className="type-label-m rounded-xs px-2 py-px text-on-surface-variant outline outline-1 -outline-offset-1 outline-outline">
          {copy.a1Extra.illustrative}
        </span>
        <span className="type-label-m text-on-surface-variant">30 days</span>
      </figcaption>
    </figure>
  )
}

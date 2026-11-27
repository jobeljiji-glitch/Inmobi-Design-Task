import type { IconName } from '../../ds/iconNames'
import { BottomSheet, Icon } from '../../ds'
import { copy } from '../../data/copy'
import { SharedLook } from '../shared/SharedLook'
import { SIZES } from '../shared/images'

type Props = {
  open: boolean
  onClose: () => void
  /** Only the first target (WhatsApp) continues the demo. */
  onPick: () => void
}

/** Neutral Material icons only: no third-party logos (AGENTS.md). */
const ICONS: IconName[] = ['chat', 'sms', 'mail', 'link']

/**
 * A2s · Android share sheet (simulated): what's being shared on top, then four targets as text names with
 * neutral icons. WhatsApp first; the others are visibly disabled, never dead taps.
 */
export function ShareSheetMock({ open, onClose, onPick }: Props) {
  const [, link] = copy.wa.message.split('👇 ')
  return (
    <BottomSheet open={open} onClose={onClose} title={copy.a2Extra.shareTitle}>
      <div className="flex items-center gap-3 rounded-m border border-outline-variant p-2">
        <SharedLook label={false} sizes={SIZES.thumb} className="h-thumb-m w-thumb-m shrink-0 rounded-s" />
        <div className="min-w-0">
          <p className="type-body-m line-clamp-2 text-on-surface">{copy.a2.question}</p>
          <p className="type-label-m truncate text-on-surface-variant">{link}</p>
        </div>
      </div>

      <ul className="mt-3 grid grid-cols-4 gap-2">
        {copy.a2Extra.targets.map((name, i) => {
          const live = i === 0
          return (
            <li key={name}>
              <button
                type="button"
                onClick={live ? onPick : undefined}
                aria-disabled={!live}
                aria-describedby={live ? undefined : 'share-not-in-demo'}
                className={`flex min-h-touch w-full flex-col items-center gap-1 rounded-m px-1 py-2 ${
                  live ? 'hover:bg-surface-container' : 'cursor-not-allowed opacity-60'
                }`}
              >
                <span
                  className={`flex size-12 items-center justify-center rounded-full ${
                    live ? 'bg-surface-container text-on-surface' : 'bg-surface-container-low text-on-surface-variant'
                  }`}
                >
                  <Icon name={ICONS[i]} size="m" />
                </span>
                <span className="type-label-m text-center text-on-surface">{name}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <p id="share-not-in-demo" className="type-label-m mt-2 text-center text-on-surface-variant">
        {copy.a2Extra.targets.slice(1).join(', ')}: {copy.a2Extra.notInDemo.toLowerCase()}
      </p>
    </BottomSheet>
  )
}

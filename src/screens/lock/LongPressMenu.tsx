import type { IconName } from '../../ds/iconNames'
import { BottomSheet, Icon } from '../../ds'
import { copy } from '../../data/copy'
import type { Dismissal } from '../../logic/reducer'

type Props = { open: boolean; onClose: () => void; onPick: (a: Dismissal) => void }

const items: { action: Dismissal; icon: IconName }[] = [
  { action: 'notNow', icon: 'schedule' },
  { action: 'notForEvent', icon: 'event_busy' },
  { action: 'fewer', icon: 'remove_circle_outline' },
  { action: 'turnOff', icon: 'settings' },
]

/** Long-press menu (500 ms, or the ⋮ button): four quiet ways out, each one tap and each undoable. */
export function LongPressMenu({ open, onClose, onPick }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title={copy.longpress.title}>
      <ul className="-mx-4 flex flex-col">
        {items.map((it, i) => (
          <li key={it.action}>
            <button
              type="button"
              onClick={() => onPick(it.action)}
              className="type-body-m flex min-h-row w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-container focus-visible:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              <Icon name={it.icon} size="m" className="text-on-surface-variant" />
              <span className="flex-1">{copy.longpress.items[i]}</span>
              {it.action === 'turnOff' && <Icon name="chevron_right" size="m" className="text-on-surface-variant" />}
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  )
}

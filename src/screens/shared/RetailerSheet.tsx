import type { ReactNode } from 'react'
import { BottomSheet, Button, Icon } from '../../ds'
import { copy } from '../../data/copy'

type Props = {
  open: boolean
  onClose: () => void
  title: string
  /** What happens in the retailer's app (one short line). */
  lead: ReactNode
  /** Why, in one quiet line. */
  note: string
  /** Prototype: the hand-off itself is simulated. */
  onOpen: () => void
  cancelLabel: string
}

/**
 * Hand-off to the retailer's own app (Glance styles, the retailer sells). Text names only, a neutral icon, no logo;
 * the button says "(simulated)" because nothing leaves the prototype.
 */
export function RetailerSheet({ open, onClose, title, lead, note, onOpen, cancelLabel }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <p className="type-body-m flex gap-2 text-on-surface">
        <Icon name="open_in_new" size="m" className="shrink-0 text-accent" />
        <span>{lead}</span>
      </p>
      <p className="type-label-m mt-2 font-normal text-on-surface-variant">{note}</p>
      <div className="mt-4 flex gap-2">
        <Button variant="outlined" className="min-w-0 flex-1" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button className="min-w-0 flex-[2]" onClick={onOpen}>
          {copy.retailer.open}
        </Button>
      </div>
    </BottomSheet>
  )
}

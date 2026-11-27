import { useEffect, useRef, useState } from 'react'
import { BottomSheet, Button, Icon } from '../../ds'
import { copy } from '../../data/copy'

type Props = {
  open: boolean
  amount: number
  onClose: () => void
  /** Called once the simulated app "returns" (1 s after a pick). */
  onPaid: () => void
}

/** Fixed hand-off delay for the simulated UPI app. Never shown as a countdown. */
const HANDOFF_MS = 1000

/**
 * A3u · UPI app picker (simulated). Three neutral rows, no app names, logos or brand colours, and nothing to type:
 * no UPI ID, PIN or phone number is ever asked for. A pick shows "Processing…" for 1 s, then A4.
 * Closing (scrim, Esc, Cancel, swipe) cancels: nothing is bought.
 */
export function UpiSheetMock({ open, amount, onClose, onPaid }: Props) {
  const u = copy.upi
  const [busy, setBusy] = useState<number | null>(null)
  const timer = useRef<number>()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Cancel = no payment: stop the hand-off and reset the rows.
  const close = () => {
    window.clearTimeout(timer.current)
    setBusy(null)
    onClose()
  }

  const pick = (i: number) => {
    if (busy !== null) return
    setBusy(i)
    timer.current = window.setTimeout(onPaid, HANDOFF_MS)
  }

  return (
    <BottomSheet open={open} onClose={close} title={u.title}>
      <p className="type-body-m text-on-surface-variant">{u.amount(amount)}</p>
      <ul className="-mx-4 mt-2 border-t border-outline-variant">
        {u.apps.map((name, i) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => pick(i)}
              disabled={busy !== null && busy !== i}
              aria-busy={busy === i}
              className="flex min-h-row w-full items-center gap-3 border-b border-outline-variant px-4 text-left text-on-surface hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40"
            >
              <Icon name="account_balance_wallet" size="m" className="shrink-0 text-on-surface-variant" />
              <span className="min-w-0 flex-1">
                <span className="type-body-m block">{name}</span>
                <span className="type-label-m block font-normal text-on-surface-variant">{u.appSub}</span>
              </span>
              {busy === i ? (
                <span className="type-label-m flex items-center gap-1 text-accent" aria-live="polite">
                  <Icon name="progress_activity" size="m" className="motion-safe:animate-spin" />
                  {u.processing}
                </span>
              ) : (
                <Icon name="chevron_right" size="m" className="text-on-surface-variant" />
              )}
            </button>
          </li>
        ))}
      </ul>
      <p className="type-label-m mt-2 flex gap-1 font-normal text-on-surface-variant">
        <Icon name="info" size="s" className="shrink-0 pt-px" />
        {u.note}
      </p>
      <div className="mt-2 flex justify-end">
        <Button variant="text" onClick={close}>
          {u.cancel}
        </Button>
      </div>
    </BottomSheet>
  )
}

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
      <p className="type-body-l text-on-surface-variant">{u.amount(amount)}</p>
      <ul className="mt-3 flex flex-col gap-2">
        {u.apps.map((name, i) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => pick(i)}
              disabled={busy !== null && busy !== i}
              aria-busy={busy === i}
              className="flex min-h-14 w-full items-center gap-4 rounded-m px-2 text-left text-on-surface hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
                <Icon name="account_balance_wallet" size="m" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="type-body-l block">{name}</span>
                <span className="type-body-m block text-on-surface-variant">{u.appSub}</span>
              </span>
              {busy === i ? (
                <span className="type-label-l flex items-center gap-2 text-primary" aria-live="polite">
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
      <p className="type-body-m mt-4 flex gap-2 text-on-surface-variant">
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

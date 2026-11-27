import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

type Props = {
  open: boolean
  message: string
  /** Usually "Undo". */
  actionLabel?: string
  onAction?: () => void
  className?: string
}

/**
 * M3 snackbar on the inverse surface. No countdown and no auto-dismiss timer here (non-invasive rule):
 * the caller decides when it goes away. Announced politely to screen readers.
 */
export function Snackbar({ open, message, actionLabel, onAction, className = '' }: Props) {
  const reduce = useReducedMotion()
  return (
    <div role="status" aria-live="polite" className={className}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 16 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            className="flex min-h-touch items-center gap-2 rounded-s bg-inverse-surface py-1 pl-4 pr-1 text-inverse-on-surface shadow-e3"
          >
            <p className="type-body-m flex-1 py-2">{message}</p>
            {actionLabel && (
              <button
                type="button"
                onClick={onAction}
                className="type-label-l min-h-touch shrink-0 rounded-full px-3 text-inverse-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-inverse-primary"
              >
                {actionLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

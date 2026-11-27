import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from 'motion/react'

/** PhoneFrame renders an element with this id so sheets stay inside the phone screen. */
export const OVERLAY_ROOT_ID = 'overlay-root'

type Props = {
  open: boolean
  onClose: () => void
  title: string
  /** Hide the visible title (still used as the dialog's accessible name). */
  hideTitle?: boolean
  children: ReactNode
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * M3 modal bottom sheet: scrim, 28 dp top corners, 32 × 4 drag handle.
 * Closes on scrim tap, Esc, or a swipe down on the handle. Focus moves in, is trapped, and returns on close.
 */
export function BottomSheet({ open, onClose, title, hideTitle = false, children }: Props) {
  const sheet = useRef<HTMLDivElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const drag = useDragControls()
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!open) return
    returnTo.current = document.activeElement as HTMLElement | null
    const id = window.requestAnimationFrame(() => {
      const first = sheet.current?.querySelector<HTMLElement>(FOCUSABLE)
      ;(first ?? sheet.current)?.focus()
    })
    return () => {
      window.cancelAnimationFrame(id)
      returnTo.current?.focus?.()
    }
  }, [open])

  // If focus falls out of the sheet (e.g. the focused button turns disabled), Esc must still close it
  // and Tab must come back inside: the trap below only sees keys that start inside the sheet.
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    if (!open) return
    const onDocKey = (e: globalThis.KeyboardEvent) => {
      const s = sheet.current
      if (!s || s.contains(document.activeElement)) return
      if (e.key === 'Escape') closeRef.current()
      else if (e.key === 'Tab') {
        e.preventDefault()
        ;(s.querySelector<HTMLElement>(FOCUSABLE) ?? s).focus()
      }
    }
    document.addEventListener('keydown', onDocKey)
    return () => document.removeEventListener('keydown', onDocKey)
  }, [open])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab' || !sheet.current) return
    const items = Array.from(sheet.current.querySelectorAll<HTMLElement>(FOCUSABLE))
    if (items.length === 0) {
      e.preventDefault()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 80 || info.velocity.y > 500) onClose()
  }

  const root = typeof document !== 'undefined' ? document.getElementById(OVERLAY_ROOT_ID) : null
  const pos = root ? 'absolute' : 'fixed'
  const t = reduce ? { duration: 0 } : { duration: 0.3, ease: [0.05, 0.7, 0.1, 1] as const }
  /** The sheet itself moves on a near-critically-damped spring (M3 Expressive spatial); the scrim fades on t. */
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 380, damping: 38 }

  const ui = (
    <AnimatePresence>
      {open && (
        <div className={`${pos} inset-0 z-40`} onKeyDown={onKeyDown}>
          <motion.div
            className="absolute inset-0 bg-scrim"
            onClick={onClose}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={t}
          />
          <motion.div
            ref={sheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="absolute inset-x-0 bottom-0 flex max-h-[90%] flex-col rounded-t-xl bg-surface-container-low pb-gesture text-on-surface shadow-e3 focus:outline-none"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={spring}
            drag="y"
            dragListener={false}
            dragControls={drag}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={onDragEnd}
          >
            <div
              className="flex h-touch shrink-0 cursor-grab touch-none items-center justify-center"
              onPointerDown={(e) => drag.start(e)}
              aria-hidden="true"
            >
              <span className="h-[var(--sheet-handle-h)] w-[var(--sheet-handle-w)] rounded-full bg-outline" />
            </div>
            <h2 id={titleId} className={hideTitle ? 'sr-only' : 'type-title-l px-6 pb-2'}>
              {title}
            </h2>
            <div className="min-h-0 overflow-y-auto px-6 pb-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )

  return createPortal(ui, root ?? document.body)
}

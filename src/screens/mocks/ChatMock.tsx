import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Button, Icon, IconButton, OVERLAY_ROOT_ID, StatusBar } from '../../ds'
import { copy } from '../../data/copy'
import { SharedLook } from '../shared/SharedLook'

type Props = {
  /** The chat's name: the group he chose on A2 ("Family"). */
  title: string
  time: string
  onClose: () => void
  onSend: () => void
  onBack: () => void
}

/** The message, then the link on its own line (as a chat app renders a pasted link). */
const [text, url] = copy.wa.message.split(' 👇 ')

function LinkCard() {
  return (
    <Link
      to="/v/sanjay"
      className="block overflow-hidden rounded-m bg-surface text-on-surface outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
    >
      <SharedLook label={false} className="aspect-[16/10] w-full" />
      <span className="block px-3 py-2">
        <span className="type-label-l block">{copy.a2.question}</span>
        <span className="type-label-m block text-on-surface-variant">{url}</span>
      </span>
    </Link>
  )
}

/**
 * A2s · chat preview (simulated): a neutral chat screen, no third-party colours or logos. The composed message
 * waits in the composer; Send moves it into the thread with sent ticks, then "Back to Glance" returns to A1.
 * Full screen over the app, so it draws its own status bar. Esc closes back to A2.
 */
export function ChatMock({ title, time, onClose, onSend, onBack }: Props) {
  const reduce = useReducedMotion()
  const [sent, setSent] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    root.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [])
  useEffect(() => {
    if (sent) root.current?.querySelector<HTMLElement>("[data-back]")?.focus()
  }, [sent])

  const send = () => {
    setSent(true)
    onSend()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
  }

  const host = document.getElementById(OVERLAY_ROOT_ID)
  const ui = (
    <motion.div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} ${copy.a2Extra.simulated}`}
      onKeyDown={onKeyDown}
      className={`${host ? 'absolute' : 'fixed'} inset-0 z-40 flex flex-col bg-surface-container-low text-on-surface`}
      initial={{ opacity: 0, x: reduce ? 0 : 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: reduce ? 0 : 0.25, ease: [0.05, 0.7, 0.1, 1] }}
    >
      <div className="shrink-0 bg-surface-container shadow-e1">
        <StatusBar time={time} className="frame-bar relative" />
        <div className="status-spacer" aria-hidden="true" />
        <div className="flex min-h-[var(--app-bar-h)] items-center gap-2 pl-1 pr-4">
          <IconButton icon="arrow_back" aria-label="Back" onClick={onClose} />
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
            <Icon name="groups" size="m" />
          </span>
          <div className="min-w-0">
            <p className="type-title-m">{title}</p>
            <p className="type-label-m text-on-surface-variant">{copy.a2Extra.simulated}</p>
          </div>
        </div>
      </div>

      {/* Thread */}
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-y-auto px-3 py-4" aria-live="polite">
        {sent && (
          <motion.div
            className="ml-auto w-[80%] rounded-l rounded-br-xs bg-primary-container p-1 text-on-primary-container shadow-e1"
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
          >
            <LinkCard />
            <p className="type-body-m px-2 pt-2">{text} 👇</p>
            <p className="type-body-m break-all px-2 text-primary underline">{url}</p>
            <p className="type-label-m flex items-center justify-end gap-1 px-2 pb-1 text-on-surface-variant">
              {time}
              <Icon name="done_all" size="s" />
              <span className="sr-only">{copy.a2Extra.sent}</span>
            </p>
          </motion.div>
        )}
      </div>

      {/* Composer, then "Back to Glance" once sent */}
      <div className="shrink-0 bg-surface-container px-3 pb-gesture pt-3">
        {sent ? (
          <Button data-back icon="arrow_back" fullWidth className="mb-3" onClick={onBack}>
            {copy.a2Extra.back}
          </Button>
        ) : (
          <div className="mb-3 flex items-end gap-2">
            <div className="min-w-0 flex-1 rounded-l bg-surface p-1">
              <LinkCard />
              <p className="type-body-m px-2 py-2">{copy.wa.message}</p>
            </div>
            <button
              type="button"
              data-autofocus
              onClick={send}
              aria-label={copy.a2Extra.send}
              className="flex size-touch shrink-0 items-center justify-center rounded-full bg-primary text-on-primary"
            >
              <Icon name="send" size="m" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  )
  return createPortal(ui, host ?? document.body)
}

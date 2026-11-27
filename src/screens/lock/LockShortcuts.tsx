import { Icon } from '../../ds'

/**
 * Android 16 lock-screen furniture so the prototype reads as a real lock screen: flashlight bottom-left, camera
 * bottom-right (44 dp glass circles) and the fingerprint area between them, where the unlock pulse plays.
 * Decorative only (aria-hidden, not tappable): the prototype's unlock is the card's CTA.
 */
export function LockShortcuts() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 flex items-center justify-between px-6 text-lock-text"
      style={{ bottom: 'calc(var(--gesture-h) + 0.5rem)' }}
      aria-hidden="true"
    >
      <span className="flex h-shortcut w-shortcut items-center justify-center rounded-full bg-lock-shortcut-bg backdrop-blur-[20px]">
        <Icon name="flashlight_on" size="m" />
      </span>
      <Icon name="fingerprint" size="l" className="opacity-80" />
      <span className="flex h-shortcut w-shortcut items-center justify-center rounded-full bg-lock-shortcut-bg backdrop-blur-[20px]">
        <Icon name="photo_camera" size="m" />
      </span>
    </div>
  )
}

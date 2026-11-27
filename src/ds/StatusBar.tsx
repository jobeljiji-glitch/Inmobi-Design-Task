import { Icon } from './Icon'

export type Tone = 'light' | 'dark'

type Props = {
  time?: string
  /** light = white content (lock screen, over images); dark = on-surface (app). */
  tone?: Tone
  /** The lock screen shows the time in the big clock instead. */
  hideTime?: boolean
  className?: string
}

/** Android 16 status bar: 32 dp, time left, network / Wi-Fi / battery right. */
export function StatusBar({
  time = '7:42',
  tone = 'dark',
  hideTime = false,
  className = 'absolute inset-x-0 top-0 z-20',
}: Props) {
  const color = tone === 'light' ? 'text-lock-text' : 'text-on-surface'
  return (
    <div className={`${className} flex h-status items-center justify-between px-4 ${color}`} aria-hidden="true">
      <span className="type-label-l tabular-nums">{hideTime ? '' : time}</span>
      <span className="flex items-center gap-1">
        <Icon name="signal_cellular_alt" size="s" fill />
        <Icon name="wifi" size="s" fill />
        <Icon name="battery_full" size="s" fill />
      </span>
    </div>
  )
}

type Props = { time?: string; tone?: 'light' | 'dark' }

/** Android 16 status bar placeholder: 32 dp, time left, network/Wi-Fi/battery right. */
export function StatusBar({ time = '7:42', tone = 'dark' }: Props) {
  const color = tone === 'light' ? 'text-lock-text' : 'text-on-surface'
  return (
    <div
      className={`absolute inset-x-0 top-0 z-20 flex h-status items-center justify-between px-4 ${color}`}
      aria-hidden="true"
    >
      <span className="type-label-l tabular-nums">{time}</span>
      <span className="flex items-center gap-1">
        <span className="icon text-[16px]">signal_cellular_alt</span>
        <span className="icon text-[16px]">wifi</span>
        <span className="icon text-[16px]">battery_full</span>
      </span>
    </div>
  )
}

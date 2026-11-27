import type { Tone } from './StatusBar'

type Props = { tone?: Tone; className?: string }

/** 24 dp gesture area with a 108 × 4 dp pill, 8 dp from the bottom. */
export function GestureBar({
  tone = 'dark',
  className = 'pointer-events-none absolute inset-x-0 bottom-0 z-20',
}: Props) {
  const pill = tone === 'light' ? 'bg-lock-text' : 'bg-on-surface'
  return (
    <div className={`${className} h-gesture`} aria-hidden="true">
      <div className={`absolute bottom-2 left-1/2 h-1 w-[108px] -translate-x-1/2 rounded-full ${pill}`} />
    </div>
  )
}

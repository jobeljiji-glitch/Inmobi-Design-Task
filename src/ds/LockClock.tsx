type Props = {
  /** e.g. "Sat, 28 Nov" */
  date: string
  /** e.g. "7:42" */
  time: string
  /**
   * Android shrinks the clock when the lock screen carries a card: date 14 + time 56, left-aligned.
   * Without a card (LS0) the large centred clock: date 16 + time 84.
   */
  compact?: boolean
  className?: string
}

/** Lock-screen clock, white, tabular figures. */
export function LockClock({ date, time, compact = false, className = '' }: Props) {
  if (compact)
    return (
      <div className={`flex flex-col items-start px-4 text-lock-text ${className}`}>
        <p className="type-lock-date">{date}</p>
        <p className="type-clock-compact">
          <time>{time}</time>
        </p>
      </div>
    )
  return (
    <div className={`flex flex-col items-center text-lock-text ${className}`}>
      <p className="type-lock-date text-base">{date}</p>
      <p className="type-clock">
        <time>{time}</time>
      </p>
    </div>
  )
}

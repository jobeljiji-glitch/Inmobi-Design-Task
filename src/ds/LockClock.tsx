type Props = {
  /** e.g. "Sat, 28 Nov" */
  date: string
  /** e.g. "7:42" */
  time: string
  className?: string
}

/** Lock-screen clock: date line 16/24 w500, then time 84/88 w300 tabular, centred, white. */
export function LockClock({ date, time, className = '' }: Props) {
  return (
    <div className={`flex flex-col items-center text-lock-text ${className}`}>
      <p className="type-lock-date">{date}</p>
      <p className="type-clock">
        <time>{time}</time>
      </p>
    </div>
  )
}

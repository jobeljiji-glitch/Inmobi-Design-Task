import { ReviewerPanel } from './ReviewerPanel'

/** R0: reviewer start page, outside the phone frame. The same panel sits beside the frame on laptop routes. */
export function ReviewerStart() {
  return (
    <div className="min-h-full bg-surface px-4 py-8">
      <div className="mx-auto max-w-[560px]">
        <ReviewerPanel />
      </div>
    </div>
  )
}

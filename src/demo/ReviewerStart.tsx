import { ReviewerPanel } from './ReviewerPanel'
import { useThemeColor } from './useThemeColor'

/** R0: reviewer start page, outside the phone frame. The same panel sits beside the frame on laptop routes. */
export function ReviewerStart() {
  useThemeColor('theme-app')
  return (
    <div className="min-h-full bg-surface px-4 py-8">
      <div className="mx-auto max-w-[560px]">
        <ReviewerPanel />
      </div>
    </div>
  )
}

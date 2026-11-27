import { Outlet } from 'react-router-dom'
import { StatusBar, GestureBar, OVERLAY_ROOT_ID } from '../ds'

/**
 * Laptop (≥ 500 px): 360 × 800 screen inside a 10 dp bezel, outer radius 36, centred.
 * Phone (< 500 px): no frame, fills the viewport (100dvh); content sits inside the safe-area insets.
 * Sheets and snackbars portal into the overlay root so they stay inside the screen.
 */
export function PhoneFrame() {
  return (
    <div className="phone-stage">
      <div className="phone-bezel">
        <div className="phone-screen bg-surface">
          <div className="phone-safe">
            <StatusBar />
            <main className="absolute inset-0 overflow-y-auto pb-gesture pt-status">
              <Outlet />
            </main>
            <div id={OVERLAY_ROOT_ID} className="pointer-events-none absolute inset-0 z-30 [&>*]:pointer-events-auto" />
            <GestureBar className="pointer-events-none absolute inset-x-0 bottom-0 z-50" />
          </div>
        </div>
      </div>
    </div>
  )
}

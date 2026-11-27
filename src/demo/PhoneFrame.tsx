import { Outlet } from 'react-router-dom'
import { StatusBar } from './StatusBar'
import { GestureBar } from './GestureBar'

/**
 * Laptop (≥ 500 px): 360 × 800 screen inside a 10 dp bezel, outer radius 36, centred.
 * Phone (< 500 px): no frame, fills the viewport (100dvh); content sits inside the safe-area insets.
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
            <GestureBar />
          </div>
        </div>
      </div>
    </div>
  )
}

import { Outlet, useLocation } from 'react-router-dom'
import { StatusBar, GestureBar, OVERLAY_ROOT_ID } from '../ds'

/** App routes whose hero image runs under the status bar; the screen draws its own status bar (tone follows scroll). */
const HERO_ROUTES = ['/app/look']
/** Public web pages (W1): on a real phone the real browser's chrome replaces the mock Android bars. */
const WEB_ROUTES = ['/v/sanjay']

/**
 * Laptop (≥ 500 px): 360 × 800 screen inside a 10 dp bezel, outer radius 36, centred.
 * Phone (< 500 px): no frame, fills the viewport (100dvh); content sits inside the safe-area insets.
 * Sheets and snackbars portal into the overlay root so they stay inside the screen.
 * Lock routes are full-bleed (the image runs under the status and gesture bars, which turn white).
 * Hero routes (A1) are full-bleed at the top only, so the unlock clip lands on the same pixels.
 */
export function PhoneFrame() {
  const { pathname } = useLocation()
  const lock = pathname.startsWith('/lock/')
  const hero = HERO_ROUTES.includes(pathname)
  const web = WEB_ROUTES.includes(pathname)
  const main =
    lock || hero
      ? 'absolute inset-0 overflow-hidden'
      : `absolute inset-0 overflow-y-auto pb-gesture pt-status ${web ? 'web-main' : ''}`
  return (
    <div className="phone-stage">
      <div className="phone-bezel">
        <div className={`phone-screen ${lock ? 'bg-device-screen' : 'bg-surface'}`}>
          <div className="phone-safe">
            {!hero && (
              <StatusBar
                tone={lock ? 'light' : 'dark'}
                hideTime={lock}
                className={`absolute inset-x-0 top-0 z-20 ${web ? 'frame-only' : ''}`}
              />
            )}
            <main className={main}>
              <Outlet />
            </main>
            <div id={OVERLAY_ROOT_ID} className="pointer-events-none absolute inset-0 z-30 [&>*]:pointer-events-auto" />
            <GestureBar tone={lock ? 'light' : 'dark'} className={`pointer-events-none absolute inset-x-0 bottom-0 z-50 ${web ? 'frame-only' : ''}`}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

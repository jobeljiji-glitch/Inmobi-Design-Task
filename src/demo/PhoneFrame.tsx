import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BottomSheet, GestureBar, Icon, OVERLAY_ROOT_ID, StatusBar } from '../ds'
import { ReviewerPanel } from './ReviewerPanel'
import { useThemeColor } from './useThemeColor'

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
  // The real phone's bar matches the screen under it: dark over the lock screen and the A1 hero, surface elsewhere.
  useThemeColor(lock || hero ? 'theme-lock' : 'theme-app')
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
                className="frame-bar absolute inset-x-0 top-0 z-20"
              />
            )}
            <main className={main}>
              <Outlet />
            </main>
            <div id={OVERLAY_ROOT_ID} className="pointer-events-none absolute inset-0 z-30 [&>*]:pointer-events-auto" />
            <GestureBar tone={lock ? 'light' : 'dark'} className="frame-bar gesture-bar pointer-events-none absolute inset-x-0 bottom-0 z-50" />
            {!web && <DemoButton overImage={lock || hero} />}
          </div>
        </div>
      </div>
      <aside className="reviewer-aside" aria-label="Reviewer controls">
        <ReviewerPanel inFrame />
      </aside>
    </div>
  )
}

/**
 * Below laptop width the reviewer panel can't sit beside the frame: a small translucent tab on the right edge
 * (24 × 56 dp visual, 48 dp target), 40 % down over imagery (lock screens, the A1 hero) and 72 % down on app screens (below
 * every list, clear of the lock card and the A1 strip), opens it as a sheet. It hides while any sheet is open, so it never sits on sheet rows. Not on W1, which is the family's own page.
 */
function DemoButton({ overImage }: { overImage: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-label="Open demo controls"
        onClick={() => setOpen(true)}
        className={`demo-fab absolute right-0 ${overImage ? 'top-[40%]' : 'top-[72%]'} z-[60] h-14 w-touch items-center justify-end focus-visible:outline-none [&:focus-visible>span]:outline [&:focus-visible>span]:outline-2 [&:focus-visible>span]:outline-lock-text`}
      >
        <span className="flex h-14 w-6 items-center justify-center rounded-l-m bg-lock-chip-bg text-lock-text backdrop-blur-[20px]">
          <Icon name="tune" size="s" />
        </span>
      </button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Demo controls">
        <ReviewerPanel inFrame hideTitle onNavigate={() => setOpen(false)} />
      </BottomSheet>
    </>
  )
}

import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Button, GlanceCard, LockClock, Snackbar } from '../../ds'
import { copy } from '../../data/copy'
import { alreadyShown, lockView, showFlatLay } from '../../logic/lock'
import type { Dismissal } from '../../logic/reducer'
import type { ScenarioPoint } from '../../logic/types'
import { dispatch, selectGlance2, selectNow, useProto } from '../../store/useProto'
import { lockClockParts, pointForLock } from '../../store/clock'
import { NotFound } from '../NotFound'
import { HERO_HEIGHT, HERO_LAYOUT_ID } from '../shared/hero'
import { lockImages } from './assets'
import { HERO_LOAD, SIZES } from '../shared/images'
import { CricketCard } from './CricketCard'
import { LockDeck } from './LockDeck'
import { LockShortcuts } from './LockShortcuts'
import { LongPressMenu } from './LongPressMenu'
import { UnlockTransition } from './UnlockTransition'

type CardCopy = {
  eyebrow: string
  headline: string
  sub: string
  cta: string
  dismiss: string
  to: string
  hero: boolean
  /** LS2: the count is shown, not only described. */
  showSub?: boolean
}

type Glance2 = ReturnType<typeof selectGlance2>

/** LS2 shows counts only, never names or the group: "They said yes · 3 of 3", or "They'd pick another" (opens the swap strip). */
const ls2Card = (g: Glance2): CardCopy =>
  g.variant === 'tryAnother'
    ? {
        ...copy.ls2,
        headline: copy.lockExtra.ls2Another.headline,
        sub: copy.lockExtra.ls2AnotherSub(g.tryAnother, g.total),
        cta: copy.lockExtra.ls2Another.cta,
        dismiss: copy.ls1.dismiss,
        to: '/app/look?sheet=swap',
        hero: false,
        showSub: true,
      }
    : { ...copy.ls2, sub: copy.lockExtra.ls2Sub(g.yes, g.total), dismiss: copy.ls1.dismiss, to: '/app/checkout', hero: false, showSub: true }

const cardFor = (p: Exclude<ScenarioPoint, 'ls0'>, g: Glance2): CardCopy =>
  p === 'ls1'
    ? { ...copy.ls1, to: '/app/look', hero: true }
    : p === 'ls2'
      ? ls2Card(g)
      : { ...copy.ls3, dismiss: copy.lockExtra.ls3Dismiss, to: '/app/look', hero: true }

/** The cricket card sits next to the stylist on the evening glances (not on the reminder or after). */
const hasCricket = (p: ScenarioPoint) => p === 'ls1' || p === 'ls2'

type Unlock = { to: string | null; hero: boolean; phase: 'pulse' | 'expand' }
type Snack = { message: string } | null

/**
 * LS0–LS3. Layers, bottom to top: image → bottom scrim → clock scrim → clock → card stack (notification-sized
 * Glance card, cricket card) with page dots and the one-time hint → snackbar → shortcuts → unlock overlay. With a
 * card the clock is Android's compact one, top-left; without (LS0, ambient pill) the large centred clock.
 * Status and gesture bars come from PhoneFrame. The column scrolls, so at 200 % text the card grows, never clips.
 */
export function LockScreen() {
  const { n } = useParams()
  if (!['0', '1', '2', '3'].includes(n ?? '')) return <NotFound />
  return <Lock key={n} point={pointForLock(n)} />
}

function Lock({ point }: { point: ScenarioPoint }) {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const s = useProto()
  const now = selectNow(s)
  // Judge the votes at this moment's time, even on the first render before setPoint lands.
  const g2 = selectGlance2({ ...s, point })
  const view = lockView({
    point,
    history: s.cardHistory,
    now,
    settings: s.settings,
    eventId: s.eventId,
    glance2Show: g2.show,
    reminderOn: s.purchased && s.remindMe,
  })
  const [page, setPage] = useState(0)
  const [menu, setMenu] = useState(false)
  const [snack, setSnack] = useState<Snack>(null)
  const [unlock, setUnlock] = useState<Unlock | null>(null)
  const [familyFailed, setFamilyFailed] = useState(false)

  // Move the simulated clock here, and record one showing per moment (revisits don't count twice).
  useEffect(() => {
    dispatch({ type: 'setPoint', point })
    const st = useProto.getState()
    if (point !== 'ls0' && view === 'card' && !alreadyShown(st.cardHistory, point, selectNow(st)))
      dispatch({ type: 'cardShown', card: point })
    // Only on entry to this moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [point])

  const card = point === 'ls0' ? null : cardFor(point, g2)
  const showLook = view === 'card' && page === 0
  const clock = lockClockParts(point)
  /** Android shrinks the clock to the top-left when a card is on the lock screen. */
  const compact = view === 'card'
  const fade = reduce ? { duration: 0 } : { duration: 0.3, ease: [0.2, 0, 0, 1] as const }
  /** Card entrance: fade + 12 dp rise, 300 ms, emphasized (prompt 08). */
  const enter = reduce ? { duration: 0 } : { duration: 0.3, ease: [0.05, 0.7, 0.1, 1] as const }

  const startUnlock = (to: string | null, hero: boolean) => {
    setSnack(null)
    setUnlock({ to, hero: hero && showLook, phase: 'pulse' })
  }
  const finishUnlock = () => {
    const to = unlock?.to
    setUnlock(null)
    if (to) navigate(to)
  }

  const onDismiss = (action: Dismissal) => {
    setMenu(false)
    dispatch({ type: 'dismiss', action, card: point })
    if (action === 'turnOff') {
      // Never silently off: open Settings with "Off" in focus, and let him choose there.
      navigate('/app/settings?focus=off')
      return
    }
    setPage(0)
    setSnack({
      message:
        action === 'notNow'
          ? copy.longpress.undoMessage
          : action === 'notForEvent'
            ? copy.lockExtra.done.notForEvent
            : copy.lockExtra.done.fewer,
    })
  }
  const openMenu = () => {
    setMenu(true)
    dispatch({ type: 'lockHintSeen' })
  }
  const onUndo = () => {
    dispatch({ type: 'undo' })
    setSnack(null)
  }

  const expanding = unlock?.phase === 'expand' && unlock.hero

  const cards = [
    card && view === 'card'
      ? {
          key: 'stylist',
          node: (
            <GlanceCard
              eyebrow={card.eyebrow}
              headline={card.headline}
              sub={card.sub}
              showSub={card.showSub}
              primary={{ label: card.cta, onClick: () => startUnlock(card.to, card.hero) }}
              dismiss={{ label: card.dismiss, onClick: () => onDismiss('notNow') }}
              onMore={openMenu}
            />
          ),
        }
      : null,
    hasCricket(point) && view === 'card'
      ? { key: 'cricket', node: <CricketCard onOpen={() => startUnlock(null, false)} /> }
      : null,
  ].filter((c): c is { key: string; node: JSX.Element } => c !== null)

  return (
    <div className="relative h-full overflow-hidden bg-device-screen">
      {/* 1 · Image: the look (or the flat-lay in hide-my-photo mode), else his family photo. */}
      <AnimatePresence initial={false}>
        {showLook ? (
          showFlatLay(s.settings) ? (
            <motion.div
              key="flatlay"
              className="absolute inset-0 bg-lock-flatlay-bg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
            >
              <img
                {...lockImages.flatlay}
                sizes="(max-width: 500px) 64vw, 264px"
                {...HERO_LOAD}
                alt={copy.lockExtra.alt.flatlay}
                className="absolute left-1/2 top-[27%] aspect-square w-[64%] -translate-x-1/2 rounded-m object-cover"
              />
            </motion.div>
          ) : (
            <motion.div
              key="look"
              layoutId={HERO_LAYOUT_ID}
              className="absolute inset-x-0 top-0 h-full overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, clipPath: expanding ? `inset(0 0 calc(100% - ${HERO_HEIGHT}) 0)` : 'inset(0 0 0% 0)' }}
              exit={{ opacity: 0 }}
              transition={expanding ? { duration: 0.45, ease: [0.05, 0.7, 0.1, 1] } : fade}
            >
              <img
                {...lockImages.look}
                sizes={SIZES.screen}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover object-bottom blur-2xl brightness-75"
              />
              <div className="look-canvas">
                <img
                  {...lockImages.look}
                  sizes={SIZES.screen}
                  {...HERO_LOAD}
                  alt={copy.a1.alt.sangeet}
                  className="look-canvas-img h-full w-full object-cover"
                />
              </div>
            </motion.div>
          )
        ) : (
          <motion.div
            key="family"
            className="absolute inset-0 bg-lock-wallpaper-fallback"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
            {/* TODO: if 07 is ever missing, the warm gradient behind it shows instead. */}
            {!familyFailed && (
              <img
                {...lockImages.family}
                sizes={SIZES.screen}
                {...HERO_LOAD}
                alt={copy.lockExtra.alt.family}
                onError={() => setFamilyFailed(true)}
                className="h-full w-full object-cover object-bottom"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Surface showing below the hero while it opens into A1. */}
      {expanding && (
        <motion.div
          className="absolute inset-x-0 bottom-0 bg-surface"
          style={{ top: HERO_HEIGHT }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45 }}
        />
      )}

      <motion.div
        className="absolute inset-0"
        animate={{ opacity: expanding ? 0 : 1 }}
        transition={{ duration: 0.2 }}
      >
        {/* 2 · Scrims: bottom (under the card) and a clock band behind the status bar + clock, on every state. */}
        <div className="pointer-events-none absolute inset-0 bg-lock-scrim-bottom" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-0" aria-hidden="true">
          <div className={`${compact ? 'lock-clock-band-compact' : 'lock-clock-band'} bg-lock-scrim-clock`} />
          {/* Short fade over the look (his face starts right under the clock), long and soft over the family photo. */}
          <div className={`${showLook && !showFlatLay(s.settings) ? 'h-10' : 'h-20'} bg-lock-scrim-clock-fade transition-[height] duration-medium`} />
        </div>

        {/* 3–4 · Clock and the card stack. Scrolls at large text sizes rather than clipping. */}
        {/* Starts below the status bar so scrolled content (200 % text) never runs under the status icons. */}
        <div className="lock-column absolute inset-x-0 bottom-0 top-status flex flex-col overflow-y-auto">
          <LockClock date={clock.date} time={clock.time} compact={compact} className={`${compact ? 'mt-2' : 'mt-8'} shrink-0`} />

          {/* The card steps aside while unlocking so the fingerprint and hint stand alone. */}
          <motion.div className="mt-auto pt-4" animate={{ opacity: unlock ? 0 : 1 }} transition={fade}>
            <AnimatePresence mode="wait">
              {view === 'card' && cards.length > 0 && (
                <motion.div
                  key="deck"
                  initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0, transition: enter }}
                  exit={{ opacity: 0, transition: fade }}
                >
                  <LockDeck cards={cards} index={page} onIndex={setPage} />
                  {!s.lockHintSeen && page === 0 && card && (
                    <p className={`type-caption ${cards.length > 1 ? '-mt-1' : 'mt-1'} text-center text-lock-text-muted`}>{copy.lockExtra.hint}</p>
                  )}
                </motion.div>
              )}
              {view === 'pill' && (
                <motion.div
                  key="pill"
                  className="flex justify-center px-4 pb-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                >
                  <Button surface="lock" variant="tonal" icon="auto_awesome" onClick={() => startUnlock('/app/look', false)}>
                    {copy.lockExtra.ambient}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
            <Snackbar
              open={!!snack}
              message={snack?.message ?? ''}
              actionLabel={copy.longpress.undoAction}
              onAction={onUndo}
              className="px-4 pt-2"
            />
          </motion.div>
        </div>
      </motion.div>

      <motion.div animate={{ opacity: unlock ? 0 : 1 }} transition={fade}>
        <LockShortcuts />
      </motion.div>

      {/* While unlocking, the screen takes no more taps. */}
      {unlock && <div className="absolute inset-0 z-30" aria-hidden="true" />}
      {unlock && (
        <UnlockTransition
          expanding={unlock.phase === 'expand'}
          onPulseEnd={() => (unlock.hero ? setUnlock({ ...unlock, phase: 'expand' }) : finishUnlock())}
          onDone={finishUnlock}
        />
      )}

      <LongPressMenu open={menu} onClose={() => setMenu(false)} onPick={onDismiss} />
    </div>
  )
}

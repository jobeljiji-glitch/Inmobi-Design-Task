import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Button, Icon, InfoRow, Segmented, Snackbar, StatusBar, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import { heroFor, type LookPart } from '../../logic/look'
import { dispatch, productById, selectVoted, selectVotes, useProto } from '../../store/useProto'
import { lockClockParts } from '../../store/clock'
import { LookHero } from './look/LookHero'
import { FitSheet, NotMeSheet, SwapSheet, WorthSheet } from './look/sheets'
import { useSheet } from './look/useSheet'

const parts: Record<string, LookPart> = { [copy.a1.toggle[0]]: 'sangeet', [copy.a1.toggle[1]]: 'wedding' }
type Toggle = (typeof copy.a1.toggle)[number]

type Snack = { message: string; undo?: boolean } | null

/**
 * A1 look hub. The hero is the top 62 % of the screen (the unlock clip lands on it); the status + app bar float over
 * it on a scrim and turn into a surface bar once the hero has scrolled away. Every price comes from the chosen jacket.
 */
export function LookHub() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const s = useProto()
  const product = productById(s.swapChoice)
  const { sheet, open, replace, close } = useSheet()
  const [toggle, setToggle] = useState<Toggle>(copy.a1.toggle[0])
  const [snack, setSnack] = useState<Snack>(null)
  const [shimmer, setShimmer] = useState(false)
  const [solid, setSolid] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const header = useRef<HTMLDivElement>(null)
  const part = parts[toggle]
  const pick = heroFor(product, part, s.previewRetired)
  const votes = selectVotes(s)
  const voted = selectVoted(s)

  // The app opened from a lock moment: keep that moment's time in the status bar.
  const time = lockClockParts(s.point === 'ls0' ? 'ls1' : s.point).time

  const onScroll = () => {
    const h = hero.current?.offsetHeight ?? 0
    const bar = header.current?.offsetHeight ?? 0
    setSolid((scroller.current?.scrollTop ?? 0) > h - bar)
  }

  // A new sheet or toggle supersedes the last snackbar (no timers: it leaves on the next action).
  const openSheet = (name: Parameters<typeof open>[0]) => {
    setSnack(null)
    open(name)
  }

  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/lock/1')
  }

  const onChoose = (id: string) => {
    close()
    if (id === s.swapChoice) return
    dispatch({ type: 'swap', productId: id })
    setSnack({ message: copy.a1Extra.swapped(`the ${copy.a1Extra.swapParts(id).desc.toLowerCase()} jacket`), undo: true })
  }

  const onFix = () => {
    close()
    const finish = () => {
      setShimmer(false)
      dispatch({ type: 'retirePreview' })
      setSnack({ message: copy.notMe.done })
    }
    if (reduce) return finish()
    setShimmer(true)
    window.setTimeout(finish, 1200)
  }

  return (
    <div className="relative h-full">
      <div ref={scroller} onScroll={onScroll} className="h-full overflow-y-auto">
        <LookHero ref={hero} pick={pick} price={product.price} shimmer={shimmer} onJacket={() => openSheet('swap')} />

        <div className="flex flex-col gap-4 px-4 pt-4">
          <Segmented
            label={copy.a1Extra.toggleLabel}
            options={copy.a1.toggle}
            value={toggle}
            onChange={(v) => {
              setSnack(null)
              setToggle(v)
            }}
          />
        </div>

        {/* The two doubts sit right under the toggle so they're visible without scrolling at 360 × 800. */}
        <div className="mt-2 flex flex-col">
          <InfoRow icon="savings" title={copy.a1Extra.rowWorth(product.price)} onClick={() => openSheet('worth')} />
          <InfoRow icon="straighten" title={copy.a1.row.fit} onClick={() => openSheet('fit')} />
        </div>

        <div className="px-4 pt-2">
          <section aria-labelledby="why-title">
            <h2 id="why-title" className="type-title-m text-on-surface">
              {copy.a1Extra.whyTitle}
            </h2>
            <motion.p
              key={part}
              className="type-body-l mt-1 text-on-surface-variant"
              initial={{ opacity: reduce ? 1 : 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
            >
              {copy.a1.why[part]}
            </motion.p>
          </section>
        </div>

        {s.edges.ownedWorks && (
          <p className="type-body-m mx-4 mt-2 flex gap-3 rounded-l bg-secondary-container p-4 text-on-secondary-container">
            <Icon name="checkroom" size="m" className="shrink-0 pt-px" />
            {copy.a1.ownedAlt}
          </p>
        )}

        <div className="sticky bottom-0 z-10 mt-4 bg-surface px-4 pb-gesture pt-3 shadow-e3">
          {/* After asking: the vote status stays in view (QA B5). Counts only. */}
          {s.votesSentAt && (
            <p
              className="type-label-l mb-2 flex min-h-6 items-center gap-2 text-on-surface-variant"
              aria-live="polite"
            >
              <Icon name={votes.closed && voted > 0 ? 'how_to_vote' : 'schedule'} size="s" className="text-primary" />
              {votes.closed && voted > 0 ? copy.a2Extra.votesIn(voted, votes.total) : copy.a2Extra.waiting(voted, votes.total)}
            </p>
          )}
          <div className="flex gap-2">
            <Button variant="outlined" className="mb-3 min-w-0 flex-1" onClick={() => navigate('/app/checkout')}>
              {copy.a1.secondary}
            </Button>
            <Button icon="groups" className="mb-3 min-w-0 flex-1" onClick={() => navigate('/app/ask')}>
              {copy.a1.cta}
            </Button>
          </div>
        </div>
      </div>

      {/* Status + app bar: on a scrim over the hero, a surface bar once scrolled. */}
      <div ref={header} className={`absolute inset-x-0 top-0 z-20 ${solid ? 'bg-surface shadow-e1' : ''}`}>
        {/* Scrim sized to the bar itself (it grows with 200 % text), then the lock screen's fade below it. */}
        {!solid && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="h-full bg-lock-scrim-clock" />
            <div className="h-10 bg-lock-scrim-clock-fade" />
          </div>
        )}
        <StatusBar tone={solid ? 'dark' : 'light'} time={time} className="relative" />
        <TopAppBar
          tone={solid ? 'surface' : 'overlay'}
          title={copy.a1.title}
          subtitle={copy.a1.dates}
          onBack={back}
          onOverflow={() => navigate('/app/settings')}
          className="relative"
        />
      </div>

      {/* Above the action bar: 48 dp buttons + 24 dp padding + gesture bar + 8 dp gap (+ the 24 + 8 dp vote line). */}
      <div className="absolute inset-x-4 z-20" style={{
          bottom: `calc(var(--gesture-h) + var(--touch-min) + 2rem${s.votesSentAt ? ' + 2rem' : ''})`,
        }}>
        <Snackbar
          open={!!snack}
          message={snack?.message ?? ''}
          actionLabel={snack?.undo ? copy.a1Extra.undo : undefined}
          onAction={() => {
            dispatch({ type: 'undo' })
            setSnack(null)
          }}
        />
      </div>

      <WorthSheet open={sheet === 'worth'} onClose={close} product={product} />
      <FitSheet open={sheet === 'fit'} onClose={close} onNotMe={() => replace('notme')} />
      <SwapSheet open={sheet === 'swap'} onClose={close} current={s.swapChoice} onChoose={onChoose} />
      <NotMeSheet open={sheet === 'notme'} onClose={close} onFix={onFix} />
    </div>
  )
}

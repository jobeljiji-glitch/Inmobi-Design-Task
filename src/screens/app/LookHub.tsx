import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { Button, Chip, Icon, Segmented, Snackbar, StatusBar, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import look from '../../data/look.json'
import { heroFor, type LookPart } from '../../logic/look'
import { formatINR } from '../../logic/money'
import { formatDay } from '../../logic/time'
import type { Product } from '../../logic/types'
import { majorityYes, primaryAction } from '../../logic/votes'
import { dispatch, productById, selectGroup, selectVoted, selectVotes, useProto, useEnterApp } from '../../store/useProto'
import { lockClockParts } from '../../store/clock'
import { LAZY_LOAD, SIZES, packshotSrc } from '../shared/images'
import { RetailerSheet } from '../shared/RetailerSheet'
import { LookHero } from './look/LookHero'
import { FitSheet, NotMeSheet, WhySheet, WorthSheet } from './look/sheets'
import { useSheet } from './look/useSheet'

const parts: Record<string, LookPart> = { [copy.a1.toggle[0]]: 'sangeet', [copy.a1.toggle[1]]: 'wedding' }
type Toggle = (typeof copy.a1.toggle)[number]
type Snack = { message: string; undo?: boolean } | null

const SIZE = copy.fit.size
const products = look.products as Product[]

/**
 * A1 look hub. Hero 68 % full-bleed (the unlock clip lands on it) under a transparent bar, Sangeet / Wedding as a
 * small pill on the hero. Below, a panel overlapping the hero by 16 dp holds everything he needs to decide without
 * scrolling: jacket, price, arrival, the three jackets inline, Worth it? / Fit / Why chips (details live in sheets),
 * and the vote status. One primary action in the sticky bar, chosen by primaryAction: Get opinions first if he asks
 * before he buys, Buy if he decides alone, and Buy for everyone once most of the people asked said yes.
 */
export function LookHub() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const s = useProto()
  useEnterApp()
  const product = productById(s.swapChoice)
  const { sheet, open, replace, close } = useSheet()
  const [toggle, setToggle] = useState<Toggle>(copy.a1.toggle[0])
  const [snack, setSnack] = useState<Snack>(null)
  const [shimmer, setShimmer] = useState(false)
  const [solid, setSolid] = useState(false)
  const [more, setMore] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const header = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const part = parts[toggle]
  const pick = heroFor(product, part, s.previewRetired)
  const votes = selectVotes(s)
  const voted = selectVoted(s)
  const group = selectGroup(s)
  // The main action follows how he decides (logic/votes primaryAction, tested).
  const bar = primaryAction(s.settings.decisionStyle, majorityYes(votes))

  // The app opened from a lock moment: keep that moment's time in the status bar.
  const time = lockClockParts(s.point === 'ls0' ? 'ls1' : s.point).time

  const onScroll = () => {
    const h = hero.current?.offsetHeight ?? 0
    const bar = header.current?.offsetHeight ?? 0
    setSolid((scroller.current?.scrollTop ?? 0) > h - bar)
  }

  /** The swap choice lives inline now: bring the strip into view and focus the chosen jacket. */
  const focusStrip = () => {
    strip.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
    strip.current?.querySelector<HTMLElement>('[aria-checked=true]')?.focus({ preventScroll: true })
  }

  // ?sheet=swap (LS2 "See options", reviewer A1s) is the strip, not a sheet.
  useEffect(() => {
    if (sheet !== 'swap') return
    close()
    window.requestAnimationFrame(focusStrip)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet])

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

  const voteLine = s.votesSentAt
    ? votes.closed && voted > 0
      ? copy.a2Extra.votesIn(group.chat, voted, votes.total)
      : copy.a2Extra.waiting(group.chat, voted, votes.total)
    : null

  return (
    <div className="relative h-full bg-surface">
      <div ref={scroller} onScroll={onScroll} className="flex h-full flex-col overflow-y-auto">
        <div className="relative flex flex-1 flex-col">
          <LookHero ref={hero} pick={pick} price={product.price} shimmer={shimmer} onJacket={focusStrip} />
          <Segmented
            label={copy.a1Extra.toggleLabel}
            options={copy.a1.toggle}
            value={toggle}
            tone="overlay"
            onChange={(v) => {
              setSnack(null)
              setToggle(v)
            }}
            className="absolute right-4 top-[calc(var(--status-h)+var(--app-bar-h)+0.5rem)] z-10"
          />
        </div>

        {/* The panel overlaps the hero by 16 dp. */}
        <section aria-label={copy.a3Extra.itemName(product.id)} className="relative z-10 -mt-4 shrink-0 rounded-t-sheet bg-surface px-4 pb-2 pt-4">
          {/* "Something he owns works": the honest answer goes first, above the jacket (no need to buy). */}
          {s.edges.ownedWorks && (
            <p className="type-body-m mb-3 flex gap-2 rounded-m bg-surface-container px-3 py-2 text-on-surface">
              <Icon name="checkroom" size="m" className="shrink-0 text-accent" />
              {copy.a1.ownedAlt}
            </p>
          )}
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="type-title-m text-on-surface">{copy.a3Extra.itemName(product.id)}</h2>
              <p className="type-label-m mt-px flex items-center gap-1 font-normal text-on-surface-variant">
                <Icon name="local_shipping" size="s" className="shrink-0" />
                {copy.a1Extra.productLine(product.brand, SIZE, formatDay(product.arrives))}
              </p>
            </div>
            <p className="type-price shrink-0 text-on-surface">{formatINR(product.price)}</p>
          </div>

          {/* Three jackets inline (a deliberate cap: one default + two swaps), the chosen one ringed, then a hand-off
              tile to the retailer for anything else. No search inside Glance. */}
          <div className="mt-3 grid grid-cols-4 gap-3">
          <div ref={strip} role="radiogroup" aria-label={copy.a1Extra.swapLabel} className="col-span-3 grid grid-cols-3 gap-3">
            {products.map((p) => {
              const on = p.id === s.swapChoice
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={copy.a1Extra.swapAria(p.id)}
                  tabIndex={on ? 0 : -1}
                  onClick={() => onChoose(p.id)}
                  onKeyDown={(e) => {
                    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
                    if (!d) return
                    e.preventDefault()
                    const i = (products.findIndex((x) => x.id === p.id) + d + products.length) % products.length
                    onChoose(products[i].id)
                    window.requestAnimationFrame(() =>
                      strip.current?.querySelector<HTMLElement>('[aria-checked=true]')?.focus(),
                    )
                  }}
                  className={`relative aspect-square w-full rounded-m p-[2px] transition-shadow duration-short focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    on ? 'ring-2 ring-accent' : 'ring-1 ring-outline-variant'
                  }`}
                >
                  <img
                    {...packshotSrc(p.id)}
                    sizes={SIZES.thumb}
                    width={56}
                    height={56}
                    {...LAZY_LOAD}
                    alt=""
                    className="h-full w-full rounded-s bg-surface-container object-cover"
                  />
                  {on && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-on-primary">
                      <Icon name="check" size="s" className="!text-[0.75rem]" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
            <button
              type="button"
              onClick={() => {
                setSnack(null)
                setMore(true)
              }}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-m px-1 text-center text-on-surface-variant ring-1 ring-outline-variant focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Icon name="open_in_new" size="s" />
              <span className="type-label-m font-normal">{copy.retailer.moreTile}</span>
            </button>
          </div>
          <p className="type-label-m mt-1 font-normal text-on-surface-variant">
            <span className="font-medium text-on-surface">{copy.a1Extra.swapParts(product.id).label}</span>
            {' · '}
            {copy.a1Extra.swapParts(product.id).desc}
          </p>

          {/* Details live in sheets (progressive disclosure). */}
          <div className="-mx-1 mt-1 flex flex-wrap gap-x-2">
            <Chip label={copy.a1Extra.chips.worth} chevron onClick={() => openSheet('worth')} />
            <Chip label={copy.a1Extra.chips.fit(SIZE)} chevron onClick={() => openSheet('fit')} />
            <Chip label={copy.a1Extra.chips.why} chevron onClick={() => openSheet('why')} />
          </div>

        </section>

        {/* Sticky action bar: one primary. After asking, the vote status rides on it, always in view (QA B5). */}
        <div className="sticky bottom-0 z-10 bg-surface px-4 pb-gesture pt-1 shadow-bar">
          {voteLine && (
            <p className="type-label-m flex items-center gap-1 pt-1 font-normal text-on-surface-variant" aria-live="polite">
              <Icon name={votes.closed && voted > 0 ? 'how_to_vote' : 'schedule'} size="s" className="text-accent" />
              {voteLine}
            </p>
          )}
          <div className="flex gap-2">
            {/* The secondary keeps its one-line label (never narrower than its text); the primary takes the rest. */}
            <Button
              variant="outlined"
              className="flex-1 whitespace-nowrap"
              onClick={() => navigate(bar.secondary === 'buy' ? '/app/checkout' : '/app/ask')}
            >
              {bar.secondary === 'buy' ? copy.a1.secondary : bar.secondary === 'ask' ? copy.a1.cta : copy.a1Extra.askAgain}
            </Button>
            {bar.primary === 'ask' ? (
              <Button icon="groups" className="min-w-0 flex-[2]" onClick={() => navigate('/app/ask')}>
                {copy.a1.cta}
              </Button>
            ) : (
              <Button className="min-w-0 flex-[2]" onClick={() => navigate('/app/checkout')}>
                {copy.a1Extra.buyCta(SIZE, product.price)}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Status + app bar: on a scrim over the hero, a surface bar once scrolled. */}
      <div ref={header} className={`absolute inset-x-0 top-0 z-20 ${solid ? 'bg-surface shadow-e1' : ''}`}>
        {!solid && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="h-full bg-lock-scrim-clock" />
            <div className="h-10 bg-lock-scrim-clock-fade" />
          </div>
        )}
        <StatusBar tone={solid ? 'dark' : 'light'} time={time} className="frame-bar relative" />
        <div className="status-spacer relative" aria-hidden="true" />
        <TopAppBar
          tone={solid ? 'surface' : 'overlay'}
          title={copy.a1.title}
          subtitle={copy.a1.dates}
          onBack={back}
          onOverflow={() => navigate('/app/settings')}
          className="relative"
        />
      </div>

      {/* Above the action bar: 48 dp buttons + 4 dp + the gesture bar + 8 dp gap (+ the 20 dp vote line). */}
      <div
        className="absolute inset-x-4 z-20"
        style={{ bottom: `calc(var(--gesture-h) + var(--touch-min) + 0.75rem${voteLine ? ' + 1.25rem' : ''})` }}
      >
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

      <RetailerSheet
        open={more}
        onClose={() => setMore(false)}
        title={copy.retailer.moreTitle}
        lead={copy.retailer.moreLead(SIZE, formatDay(look.event.deliverBy))}
        note={copy.retailer.moreNote}
        cancelLabel={copy.retailer.cancel}
        onOpen={() => {
          setMore(false)
          setSnack({ message: copy.a2Extra.notInDemo })
        }}
      />
      <WorthSheet open={sheet === 'worth'} onClose={close} product={product} />
      <FitSheet open={sheet === 'fit'} onClose={close} onNotMe={() => replace('notme')} />
      <WhySheet open={sheet === 'why'} onClose={close} part={part} />
      <NotMeSheet open={sheet === 'notme'} onClose={close} onFix={onFix} />
    </div>
  )
}

import { describe, expect, it } from 'vitest'
import { initialState, nowOf, reducer, type Action, type ProtoState } from './reducer'
import { alreadyShown, lockView, showFlatLay } from './lock'
import { glance2 } from './votes'
import { cutoffFor } from './checkout'
import { event } from './fixtures'

const run = (...actions: Action[]): ProtoState => actions.reduce(reducer, initialState)
const view = (s: ProtoState) =>
  lockView({
    point: s.point,
    history: s.cardHistory,
    now: nowOf(s),
    settings: s.settings,
    eventId: s.eventId,
    reminderOn: s.purchased && s.remindMe,
  })
const bought: Action[] = [
  { type: 'purchase', productId: 'j1', price: 1699 },
  { type: 'setRemindMe', value: true },
]
const shown1: Action = { type: 'cardShown', card: 'ls1' }

describe('lockView', () => {
  it('LS1 shows the card, and still does after it was recorded as shown (refresh is the same showing)', () => {
    expect(view(initialState)).toBe('card')
    expect(view(run(shown1))).toBe('card')
    expect(alreadyShown(run(shown1).cardHistory, 'ls1', nowOf(initialState))).toBe(true)
  })
  it('LS3 (Sat 5 pm) only if he bought and ticked the reminder', () => {
    const ls3: Action = { type: 'setPoint', point: 'ls3' }
    expect(view(run(shown1, ls3))).toBe('wallpaper')
    expect(view(run(shown1, bought[0], ls3))).toBe('wallpaper')
    expect(view(run(shown1, { type: 'setRemindMe', value: true }, ls3))).toBe('wallpaper')
    expect(view(run(shown1, ...bought, ls3))).toBe('card')
  })
  it('LS0 is the family wallpaper only, even after an order with the reminder (the card retires)', () => {
    expect(view(run(shown1, ...bought, { type: 'setPoint', point: 'ls0' }))).toBe('wallpaper')
    expect(view(run({ type: 'setPoint', point: 'ls0' }))).toBe('wallpaper')
  })
  it('Not now hides the card; Undo brings it back', () => {
    const s = run(shown1, { type: 'dismiss', action: 'notNow', card: 'ls1' })
    expect(view(s)).toBe('wallpaper')
    expect(view(reducer(s, { type: 'undo' }))).toBe('card')
  })
  it('Not for this event hides the card on later moments too', () => {
    const s = run(shown1, ...bought, { type: 'dismiss', action: 'notForEvent', card: 'ls1' })
    expect(view(s)).toBe('wallpaper')
    expect(view(reducer(s, { type: 'setPoint', point: 'ls3' }))).toBe('wallpaper')
  })
  it('Fewer like this leaves the quiet pill', () => {
    const s = run(shown1, { type: 'dismiss', action: 'fewer', card: 'ls1' })
    expect(view(s)).toBe('pill')
    expect(view(reducer(s, { type: 'undo' }))).toBe('card')
  })
  it('A5 show modes: moments → card, show me less → pill, off → wallpaper; Reset restores the card', () => {
    const mode = (showMode: 'moments' | 'less' | 'off') => view(run({ type: 'setSettings', patch: { showMode } }))
    expect(mode('moments')).toBe('card')
    expect(mode('less')).toBe('pill')
    expect(mode('off')).toBe('wallpaper')
    expect(view(run({ type: 'setSettings', patch: { showMode: 'off' } }, { type: 'reset' }))).toBe('card')
  })
  it('A0: without calendar or orders consent the lock screen stays silent; the photo is optional', () => {
    expect(view(run({ type: 'setConsent', patch: { calendar: false } }))).toBe('wallpaper')
    expect(view(run({ type: 'setConsent', patch: { orders: false } }))).toBe('wallpaper')
    const noPhoto = run({ type: 'setConsent', patch: { photo: false } })
    expect(view(noPhoto)).toBe('card')
    expect(noPhoto.settings.consent).toEqual({ photo: false, calendar: true, orders: true })
  })
  it('flat-lay when Hide my photo is on or the photo permission is off', () => {
    expect(showFlatLay(initialState.settings)).toBe(false)
    expect(showFlatLay(run({ type: 'setSettings', patch: { hidePhoto: true } }).settings)).toBe(true)
    expect(showFlatLay(run({ type: 'setConsent', patch: { photo: false } }).settings)).toBe(true)
    expect(showFlatLay(run({ type: 'setConsent', patch: { photo: false } }, { type: 'reset' }).settings)).toBe(false)
  })
  it('Turn off only records intent (Settings decides)', () => {
    expect(view(run(shown1, { type: 'dismiss', action: 'turnOff', card: 'ls1' }))).toBe('card')
    expect(view(run({ type: 'setSettings', patch: { showMode: 'off' } }))).toBe('wallpaper')
  })
  it('LS1 → LS2 → LS3 each show once; the event cap is not tripped by revisits', () => {
    const s = run(
      shown1,
      ...bought,
      { type: 'setPoint', point: 'ls2' },
      { type: 'cardShown', card: 'ls2' },
      { type: 'setPoint', point: 'ls3' },
      { type: 'cardShown', card: 'ls3' },
    )
    expect(view(s)).toBe('card')
    expect(view(reducer(s, { type: 'setPoint', point: 'ls1' }))).toBe('card')
  })
})

describe('LS2 is gated on the family votes', () => {
  const ls2View = (s: ProtoState) => {
    const g = glance2({
      votes: s.votes,
      familySize: 3,
      sentAt: s.votesSentAt,
      now: nowOf(s),
      cutoff: cutoffFor(event.deliverBy),
      purchased: s.purchased,
      cutOffPassed: s.edges.cutOffPassed,
    })
    return lockView({
      point: s.point,
      history: s.cardHistory,
      now: nowOf(s),
      settings: s.settings,
      eventId: s.eventId,
      glance2Show: g.show,
    })
  }
  const toLs2: Action = { type: 'setPoint', point: 'ls2' }
  const sent: Action = { type: 'sendToFamily' }
  const fam: Action = { type: 'simulateFamilyVotes', memberIds: ['f1', 'f2', 'f3'] }
  it('no stylist card on Mon if he never asked', () => {
    expect(ls2View(run(shown1, toLs2))).toBe('wallpaper')
  })
  it('no stylist card on Mon if he asked but nobody voted', () => {
    expect(ls2View(run(shown1, sent, toLs2))).toBe('wallpaper')
  })
  it('card once the votes are in (3 of 3)', () => {
    expect(ls2View(run(shown1, sent, fam, toLs2))).toBe('card')
  })
  it('votes from the vote page count too, but 1 yes of 3 is not "Family says yes"', () => {
    const one: Action = { type: 'vote', memberId: 'f1', choice: 'yes' }
    const two: Action = { type: 'vote', memberId: 'f2', choice: 'yes' }
    expect(ls2View(run(shown1, sent, one, toLs2))).toBe('wallpaper')
    expect(ls2View(run(shown1, sent, one, two, toLs2))).toBe('card')
  })
  it('hidden with the cut-off edge on; lockView without the gate never shows LS2', () => {
    const s = run(shown1, sent, fam, toLs2)
    expect(ls2View(reducer(s, { type: 'setEdge', edge: 'cutOffPassed', value: true }))).toBe('wallpaper')
    expect(view(s)).toBe('wallpaper')
  })
})

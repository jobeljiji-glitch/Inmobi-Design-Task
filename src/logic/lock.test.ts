import { describe, expect, it } from 'vitest'
import { initialState, nowOf, reducer, type Action, type ProtoState } from './reducer'
import { alreadyShown, lockView } from './lock'

const run = (...actions: Action[]): ProtoState => actions.reduce(reducer, initialState)
const view = (s: ProtoState) =>
  lockView({ point: s.point, history: s.cardHistory, now: nowOf(s), settings: s.settings, eventId: s.eventId })
const shown1: Action = { type: 'cardShown', card: 'ls1' }

describe('lockView', () => {
  it('LS1 shows the card, and still does after it was recorded as shown (refresh is the same showing)', () => {
    expect(view(initialState)).toBe('card')
    expect(view(run(shown1))).toBe('card')
    expect(alreadyShown(run(shown1).cardHistory, 'ls1', nowOf(initialState))).toBe(true)
  })
  it('LS0 is the family wallpaper only', () => {
    expect(view(run({ type: 'setPoint', point: 'ls0' }))).toBe('wallpaper')
  })
  it('Not now hides the card; Undo brings it back', () => {
    const s = run(shown1, { type: 'dismiss', action: 'notNow', card: 'ls1' })
    expect(view(s)).toBe('wallpaper')
    expect(view(reducer(s, { type: 'undo' }))).toBe('card')
  })
  it('Not for this event hides the card on later moments too', () => {
    const s = run(shown1, { type: 'dismiss', action: 'notForEvent', card: 'ls1' })
    expect(view(s)).toBe('wallpaper')
    expect(view(reducer(s, { type: 'setPoint', point: 'ls3' }))).toBe('wallpaper')
  })
  it('Fewer like this leaves the quiet pill', () => {
    const s = run(shown1, { type: 'dismiss', action: 'fewer', card: 'ls1' })
    expect(view(s)).toBe('pill')
    expect(view(reducer(s, { type: 'undo' }))).toBe('card')
  })
  it('Turn off only records intent (Settings decides)', () => {
    expect(view(run(shown1, { type: 'dismiss', action: 'turnOff', card: 'ls1' }))).toBe('card')
    expect(view(run({ type: 'setSettings', patch: { showMode: 'off' } }))).toBe('wallpaper')
  })
  it('LS1 → LS2 → LS3 each show once; the event cap is not tripped by revisits', () => {
    const s = run(
      shown1,
      { type: 'setPoint', point: 'ls2' },
      { type: 'cardShown', card: 'ls2' },
      { type: 'setPoint', point: 'ls3' },
      { type: 'cardShown', card: 'ls3' },
    )
    expect(view(s)).toBe('card')
    expect(view(reducer(s, { type: 'setPoint', point: 'ls1' }))).toBe('card')
  })
})

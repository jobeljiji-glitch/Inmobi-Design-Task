import { describe, expect, it } from 'vitest'
import { initialState, nowOf, reducer, type Action, type ProtoState } from './reducer'
import { canShowCard } from './caps'
import { glance2, voteSummary } from './votes'
import { family } from './fixtures'
import { lockView } from './lock'
import { SCENARIO_TIMES } from './scenario'

const run = (...actions: Action[]): ProtoState => actions.reduce(reducer, initialState)

describe('reducer', () => {
  it('the one-time lock hint is seen after a dismiss (and stays seen after Undo) or when marked', () => {
    expect(initialState.lockHintSeen).toBe(false)
    const d = run({ type: 'dismiss', action: 'notNow', card: 'ls1' })
    expect(d.lockHintSeen).toBe(true)
    expect(reducer(d, { type: 'undo' }).lockHintSeen).toBe(true)
    const m = run({ type: 'lockHintSeen' })
    expect(m.lockHintSeen).toBe(true)
    expect(reducer(m, { type: 'lockHintSeen' })).toBe(m)
    expect(reducer(m, { type: 'reset' }).lockHintSeen).toBe(false)
  })
  it('scenario clock moves between time points', () => {
    expect(nowOf(initialState)).toBe('2026-11-28T19:42')
    expect(nowOf(run({ type: 'setPoint', point: 'ls0' }))).toBe('2026-12-07T08:15')
  })
  it('asks the family by default; another group starts from no votes, the same group keeps them', () => {
    expect(initialState.askGroupId).toBe('family')
    expect(initialState.settings.decisionStyle).toBe('asksFirst')
    const voted = run({ type: 'sendToGroup' }, { type: 'simulateVotes', memberIds: family })
    expect(reducer(voted, { type: 'setAskGroup', groupId: 'family' })).toBe(voted)
    const work = reducer(voted, { type: 'setAskGroup', groupId: 'work' })
    expect(work).toMatchObject({ askGroupId: 'work', votes: [], votesSentAt: undefined })
    expect(run({ type: 'setSettings', patch: { decisionStyle: 'decidesAlone' } }).settings.decisionStyle).toBe('decidesAlone')
  })
  it('swap is undoable', () => {
    const s = run({ type: 'swap', productId: 'j2' })
    expect(s.swapChoice).toBe('j2')
    expect(reducer(s, { type: 'undo' }).swapChoice).toBe('j1')
  })
  it('Not now records a snooze, and Undo removes it', () => {
    const s = run({ type: 'cardShown', card: 'ls1' }, { type: 'dismiss', action: 'notNow', card: 'ls1' })
    expect(s.cardHistory.map((h) => h.action)).toEqual(['shown', 'notNow'])
    const u = reducer(s, { type: 'undo' })
    expect(u.cardHistory.map((h) => h.action)).toEqual(['shown'])
    expect(u.undo).toBeUndefined()
  })
  it('Not for this event stops the event; Undo restores it', () => {
    const s = run({ type: 'dismiss', action: 'notForEvent', card: 'ls1' })
    expect(s.settings.stoppedEventIds).toEqual(['rohan-wedding'])
    expect(canShowCard(s.cardHistory, '2026-11-29T19:00', s.settings, s.eventId).show).toBe(false)
    expect(reducer(s, { type: 'undo' }).settings.stoppedEventIds).toEqual([])
  })
  it('Fewer like this switches to show me less; Turn off does not silently turn off', () => {
    expect(run({ type: 'dismiss', action: 'fewer', card: 'ls1' }).settings.showMode).toBe('less')
    expect(run({ type: 'dismiss', action: 'turnOff', card: 'ls1' }).settings.showMode).toBe('moments')
  })
  it('settings: show mode, hide photo, quiet hours', () => {
    const s = run({ type: 'setSettings', patch: { showMode: 'off', hidePhoto: true, quietHours: false } })
    expect(s.settings).toMatchObject({ showMode: 'off', hidePhoto: true, quietHours: false })
  })
  it('votes: sending stamps the time; simulated votes follow the try-another edge', () => {
    const yes = run({ type: 'sendToGroup' }, { type: 'simulateVotes', memberIds: family })
    expect(yes.votesSentAt).toBe('2026-11-28T19:42')
    expect(voteSummary(yes.votes, family.length).verdict).toBe('yes')
    const no = run({ type: 'setEdge', edge: 'familyTryAnother', value: true }, { type: 'simulateVotes', memberIds: family })
    expect(voteSummary(no.votes, family.length).verdict).toBe('tryAnother')
  })
  it('a single vote from the web page counts', () => {
    const s = run({ type: 'vote', memberId: 'f1', choice: 'yes' })
    expect(voteSummary(s.votes, 3)).toMatchObject({ yes: 1, pending: 2 })
  })
  it('purchase, remind me, edges, reset', () => {
    const s = run(
      { type: 'purchase', productId: 'j1', price: 1759 },
      { type: 'setRemindMe', value: true },
      { type: 'setEdge', edge: 'soldOut', value: true },
    )
    expect(s).toMatchObject({ purchased: true, purchasedId: 'j1', purchasedPrice: 1759, remindMe: true })
    expect(s.edges.soldOut).toBe(true)
    expect(reducer(s, { type: 'reset' })).toEqual(initialState)
  })
  it('one order per event: a second purchase is ignored', () => {
    const s = run({ type: 'purchase', productId: 'j1', price: 1699 })
    expect(reducer(s, { type: 'purchase', productId: 'j3', price: 1819 })).toBe(s)
  })
  it('jump to LS2 sets up a full yes vote so the card shows (try-another with that edge on)', () => {
    const at = (st: ProtoState) => ({ ...st, point: 'ls2' as const })
    const show = (st: ProtoState) =>
      glance2({ votes: st.votes, groupSize: 3, sentAt: st.votesSentAt, now: SCENARIO_TIMES.ls2, cutoff: '2026-12-01T23:59', purchased: st.purchased })
    const s = at(run({ type: 'purchase', productId: 'j1', price: 1699 }, { type: 'prepareJump', to: 'ls2', memberIds: family }))
    expect(s.purchased).toBe(false)
    expect(show(s)).toMatchObject({ show: true, variant: 'yes', yes: 3 })
    expect(lockView({ point: 'ls2', history: s.cardHistory, now: SCENARIO_TIMES.ls2, settings: s.settings, eventId: s.eventId, glance2Show: show(s).show })).toBe('card')
    const t = run({ type: 'setEdge', edge: 'familyTryAnother', value: true }, { type: 'prepareJump', to: 'ls2', memberIds: family })
    expect(show(t)).toMatchObject({ show: true, variant: 'tryAnother', tryAnother: 3 })
  })
  it('jump to LS3 sets up the order and the reminder so the card shows', () => {
    const s = run({ type: 'prepareJump', to: 'ls3', productId: 'j1', price: 1699 })
    expect(s).toMatchObject({ purchased: true, purchasedId: 'j1', purchasedPrice: 1699, remindMe: true })
    expect(lockView({ point: 'ls3', history: [], now: SCENARIO_TIMES.ls3, settings: s.settings, eventId: s.eventId, reminderOn: s.purchased && s.remindMe })).toBe('card')
    const bought = run({ type: 'purchase', productId: 'j3', price: 1819 }, { type: 'prepareJump', to: 'ls3', productId: 'j1', price: 1699 })
    expect(bought).toMatchObject({ purchasedId: 'j3', remindMe: true })
  })
  it('undo with nothing to undo is a no-op', () => {
    expect(reducer(initialState, { type: 'undo' })).toBe(initialState)
  })
})

import { SCENARIO_TIMES } from './scenario'
import type { CardAction, Consent, CardEvent, EdgeFlags, Instant, ScenarioPoint, Settings, Vote, VoteChoice } from './types'

/** Every piece of simulated prototype state. Pure data, serialisable. */
export type ProtoState = {
  point: ScenarioPoint
  eventId: string
  swapChoice: string
  /** Who "Get opinions" goes to (look.json askGroups id). */
  askGroupId: string
  votes: Vote[]
  votesSentAt?: Instant
  purchased: boolean
  purchasedId?: string
  /** Integer rupees actually paid (after any price change). */
  purchasedPrice?: number
  /** "Remind me what to wear on Sat, 5 pm" at checkout: the only way LS3 appears. */
  remindMe: boolean
  settings: Settings
  cardHistory: CardEvent[]
  edges: EdgeFlags
  /** "Doesn't look like me?" retired the first render; A1 shows the regenerated (re-cropped) one. */
  previewRetired: boolean
  /** The one-time lock hint ("Swipe to dismiss · hold for options") has been seen and acted on. */
  lockHintSeen: boolean
  /** Snapshot restored by `undo` (every dismiss and swap is undoable). */
  undo?: Pick<ProtoState, 'settings' | 'cardHistory' | 'swapChoice'>
}

export type Dismissal = Exclude<CardAction, 'shown'>

export type Action =
  | { type: 'setPoint'; point: ScenarioPoint }
  | { type: 'enterApp' }
  | { type: 'swap'; productId: string }
  | { type: 'cardShown'; card: string }
  | { type: 'dismiss'; action: Dismissal; card: string }
  | { type: 'undo' }
  | { type: 'setAskGroup'; groupId: string }
  | { type: 'sendToGroup' }
  | { type: 'vote'; memberId: string; choice: VoteChoice }
  | { type: 'simulateVotes'; memberIds: string[] }
  | { type: 'purchase'; productId: string; price: number }
  | { type: 'setRemindMe'; value: boolean }
  | { type: 'setSettings'; patch: Partial<Settings> }
  | { type: 'setConsent'; patch: Partial<Consent> }
  | { type: 'setEdge'; edge: keyof EdgeFlags; value: boolean }
  | { type: 'retirePreview' }
  | { type: 'lockHintSeen' }
  /** Reviewer jump list: set up what LS2 / LS3 are gated on, so the jump never lands on an empty lock screen. */
  | { type: 'prepareJump'; to: 'ls2'; memberIds: string[] }
  | { type: 'prepareJump'; to: 'ls3'; productId: string; price: number }
  | { type: 'reset' }

export const initialSettings: Settings = {
  showMode: 'moments',
  hidePhoto: false,
  quietHours: true,
  consent: { photo: true, calendar: true, orders: true },
  stoppedEventIds: [],
  decisionStyle: 'asksFirst',
}

export const initialState: ProtoState = {
  point: 'ls1',
  eventId: 'rohan-wedding',
  swapChoice: 'j1',
  askGroupId: 'family',
  votes: [],
  purchased: false,
  remindMe: false,
  settings: initialSettings,
  cardHistory: [],
  edges: { priceChanged: false, soldOut: false, cutOffPassed: false, familyTryAnother: false, ownedWorks: false },
  previewRetired: false,
  lockHintSeen: false,
}

export const nowOf = (s: ProtoState): Instant => SCENARIO_TIMES[s.point]

/**
 * The moment the purchase flow (A1, A2, A3, W1) runs at. Before an order exists it is always a pre-cut-off moment:
 * jumping from LS3 / LS0 into the app (or reloading with that point saved) goes back to LS2 if the link was sent,
 * else LS1. Only the reviewer's "cut-off passed" edge shows "Too late". Never the real clock.
 */
export const appPoint = (s: ProtoState): ScenarioPoint =>
  !s.purchased && (s.point === 'ls3' || s.point === 'ls0') ? (s.votesSentAt ? 'ls2' : 'ls1') : s.point

const snapshot = (s: ProtoState): ProtoState['undo'] => ({
  settings: s.settings,
  cardHistory: s.cardHistory,
  swapChoice: s.swapChoice,
})

export function reducer(s: ProtoState, a: Action): ProtoState {
  const now = nowOf(s)
  switch (a.type) {
    case 'setPoint':
      return { ...s, point: a.point }
    case 'enterApp': {
      const point = appPoint(s)
      return point === s.point ? s : { ...s, point }
    }
    case 'swap':
      return { ...s, undo: snapshot(s), swapChoice: a.productId }
    case 'cardShown':
      return { ...s, cardHistory: [...s.cardHistory, { at: now, eventId: s.eventId, card: a.card, action: 'shown' }] }
    case 'dismiss': {
      const cardHistory = [...s.cardHistory, { at: now, eventId: s.eventId, card: a.card, action: a.action }]
      let settings = s.settings
      if (a.action === 'notForEvent')
        settings = { ...settings, stoppedEventIds: [...new Set([...settings.stoppedEventIds, s.eventId])] }
      if (a.action === 'fewer') settings = { ...settings, showMode: 'less' }
      // 'turnOff' only records intent: the UI opens Settings with Off focused, never silently off.
      return { ...s, undo: snapshot(s), cardHistory, settings, lockHintSeen: true }
    }
    case 'undo':
      return s.undo ? { ...s, ...s.undo, undo: undefined } : s
    case 'setAskGroup':
      // Each group answers its own question: a different group starts from no votes.
      if (a.groupId === s.askGroupId) return s
      return { ...s, askGroupId: a.groupId, votes: [], votesSentAt: undefined }
    case 'sendToGroup':
      return { ...s, votesSentAt: now }
    case 'vote':
      // A vote implies the link was sent (W1 opened standalone on another phone).
      return {
        ...s,
        votesSentAt: s.votesSentAt ?? now,
        votes: [...s.votes, { memberId: a.memberId, choice: a.choice, at: now }],
      }
    case 'simulateVotes': {
      const choice: VoteChoice = s.edges.familyTryAnother ? 'tryAnother' : 'yes'
      return {
        ...s,
        votesSentAt: s.votesSentAt ?? now,
        votes: a.memberIds.map((memberId) => ({ memberId, choice, at: now })),
      }
    }
    case 'purchase':
      // One order per event: a second Pay (double tap, back then Pay) never buys twice.
      if (s.purchased) return s
      return { ...s, purchased: true, purchasedId: a.productId, purchasedPrice: a.price, undo: undefined }
    case 'setRemindMe':
      return { ...s, remindMe: a.value }
    case 'setSettings':
      return { ...s, settings: { ...s.settings, ...a.patch } }
    case 'setConsent':
      return { ...s, settings: { ...s.settings, consent: { ...s.settings.consent, ...a.patch } } }
    case 'setEdge':
      return { ...s, edges: { ...s.edges, [a.edge]: a.value } }
    case 'retirePreview':
      return { ...s, previewRetired: true }
    case 'lockHintSeen':
      return s.lockHintSeen ? s : { ...s, lockHintSeen: true }
    case 'prepareJump': {
      if (a.to === 'ls2') {
        // Everyone voted (yes, or "try another" with that edge on), asked on Saturday; not bought yet.
        const choice: VoteChoice = s.edges.familyTryAnother ? 'tryAnother' : 'yes'
        const sentAt = s.votesSentAt ?? SCENARIO_TIMES.ls1
        return {
          ...s,
          votesSentAt: sentAt,
          votes: a.memberIds.map((memberId) => ({ memberId, choice, at: sentAt })),
          purchased: false,
          purchasedId: undefined,
          purchasedPrice: undefined,
        }
      }
      // LS3: bought, with "Remind me what to wear" on.
      return s.purchased
        ? { ...s, remindMe: true }
        : { ...s, purchased: true, purchasedId: a.productId, purchasedPrice: a.price, remindMe: true, undo: undefined }
    }
    case 'reset':
      return initialState
  }
}

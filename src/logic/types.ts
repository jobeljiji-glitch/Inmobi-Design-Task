/** Domain types. Pure TS: no React, no Date.now(). */

/** Scenario instant as a naive local ISO string: `YYYY-MM-DDTHH:mm`. */
export type Instant = string
/** Calendar date: `YYYY-MM-DD`. */
export type DateStr = string

export type ScenarioPoint = 'ls1' | 'ls2' | 'ls3' | 'ls0'

export type ShowMode = 'moments' | 'less' | 'off'

export type Consent = { photo: boolean; calendar: boolean; orders: boolean }

/** How he usually decides (in a real product: whether he asked someone before most past purchases). */
export type DecisionStyle = 'asksFirst' | 'decidesAlone'

/** Who "Get opinions" goes to: a recent chat or group. Member ids only; names never reach the lock screen. */
export type AskGroup = { id: string; label: string; chat: string; members: string[] }

export type Settings = {
  /** Picks the A1 primary action (logic/votes primaryAction). */
  decisionStyle: DecisionStyle
  showMode: ShowMode
  hidePhoto: boolean
  /** Quiet hours 22:00–08:00 on/off. */
  quietHours: boolean
  consent: Consent
  /** Events the user chose "Not for this event" on. */
  stoppedEventIds: string[]
}

export type EventPart = { key: string; label: string; date: DateStr; time: string }

export type LookEvent = {
  id: string
  title: string
  place: string
  parts: EventPart[]
  travelDate: DateStr
  deliverBy: DateStr
}

export type Product = {
  id: string
  role: string
  label: string
  name: string
  brand: string
  store: string
  price: number
  packshot: string
  arrives: DateStr
  /** Sizes in stock; undefined means every size. */
  inStock?: string[]
  /** Look renders per event part (look.json paths), e.g. { sangeet: '/img/sanjay/03-sangeet-j1.webp' }. */
  renders?: Partial<Record<string, string>>
  /** Illustrative 30-day price points (always labelled "Illustrative" where shown). */
  priceHistoryIllustrative?: number[]
}

export type OwnedItem = { id: string; name: string; usedIn: string[] }

export type CardAction = 'shown' | 'notNow' | 'notForEvent' | 'fewer' | 'turnOff'

export type CardEvent = { at: Instant; eventId: string; card: string; action: CardAction }

export type VoteChoice = 'yes' | 'tryAnother'

export type Vote = { memberId: string; choice: VoteChoice; at: Instant }

export type EdgeFlags = {
  priceChanged: boolean
  soldOut: boolean
  cutOffPassed: boolean
  familyTryAnother: boolean
  /** A1: something he already owns works, so the hub says "no need to buy". */
  ownedWorks: boolean
}

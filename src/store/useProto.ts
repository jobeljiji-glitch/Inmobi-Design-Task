import { useEffect } from 'react'
import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { appPoint, initialState, nowOf, reducer, type Action, type ProtoState } from '../logic/reducer'
import { canShowCard } from '../logic/caps'
import { checkout, cutoffFor, ownedFor } from '../logic/checkout'
import { CHANGED_PRICE } from '../logic/scenario'
import { glance2, voteSummary } from '../logic/votes'
import type { AskGroup, OwnedItem, Product } from '../logic/types'
import look from '../data/look.json'

/** localStorage wrapped in try/catch: private windows and blocked storage must not break the prototype. */
const safeStorage: StateStorage = {
  getItem: (k) => {
    try {
      return localStorage.getItem(k)
    } catch {
      return null
    }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v)
    } catch {
      /* ignore */
    }
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k)
    } catch {
      /* ignore */
    }
  },
}

type Store = ProtoState & { dispatch: (a: Action) => void }

export const useProto = create<Store>()(
  persist(
    (set) => ({
      ...initialState,
      dispatch: (a) => set((s) => reducer(s, a)),
    }),
    {
      name: 'glance-stylist-proto',
      version: 3,
      storage: createJSONStorage(() => safeStorage),
      // v3 (step 14): who he asks + how he decides. Older saves keep everything else.
      migrate: (persisted, version) => {
        const s = (persisted ?? {}) as Partial<ProtoState>
        if (version >= 3) return s as ProtoState
        return {
          ...initialState,
          ...s,
          askGroupId: s.askGroupId ?? initialState.askGroupId,
          settings: { ...initialState.settings, ...s.settings },
        } as ProtoState
      },
      partialize: ({ dispatch: _d, ...state }) => state,
    },
  ),
)

export const dispatch = (a: Action) => useProto.getState().dispatch(a)

// ── Derived selectors (pure functions over the store state) ──────────────
const products = look.products as Product[]
export const productById = (id: string) => products.find((p) => p.id === id) ?? products[0]
export const CUTOFF = cutoffFor(look.event.deliverBy)

export const selectNow = (s: ProtoState) => nowOf(s)

/** Who "Get opinions" goes to (A2 Change sheet). Falls back to the family group. */
export const ASK_GROUPS = look.askGroups as AskGroup[]
export const groupById = (id: string) => ASK_GROUPS.find((g) => g.id === id) ?? ASK_GROUPS[0]
export const selectGroup = (s: ProtoState) => groupById(s.askGroupId)

export const selectVotes = (s: ProtoState) =>
  voteSummary(s.votes, selectGroup(s).members.length, { now: nowOf(s), sentAt: s.votesSentAt })

export const selectCard = (s: ProtoState) => canShowCard(s.cardHistory, nowOf(s), s.settings, s.eventId)

/** LS2: only once the votes are in, before the cut-off, not yet bought (logic/votes.ts glance2, tested). */
export const selectGlance2 = (s: ProtoState) =>
  glance2({
    votes: s.votes,
    groupSize: selectGroup(s).members.length,
    sentAt: s.votesSentAt,
    now: nowOf(s),
    cutoff: CUTOFF,
    purchased: s.purchased,
    cutOffPassed: s.edges.cutOffPassed,
  })

/** Votes cast so far (one per member), counts only. */
export const selectVoted = (s: ProtoState) => new Set(s.votes.map((v) => v.memberId)).size

/** The "price changed" edge raises the chosen piece by the same ₹60 as the copy (₹1,699 → ₹1,759). */
const PRICE_BUMP = CHANGED_PRICE - products[0].price

/**
 * The "sold out in L" edge is about the piece the family voted on: the maroon (j1). Checkout then offers the
 * other jackets for him to choose; it never swaps for him.
 */
export const selectCheckout = (s: ProtoState) =>
  checkout(
    {
      product: productById(s.swapChoice),
      size: look.user.size,
      ownedInLook: ownedFor(look.owned as OwnedItem[], 'sangeet'),
      catalog: products,
      original: products[0],
      now: nowOf({ ...s, point: appPoint(s) }),
      cutoff: CUTOFF,
    },
    {
      priceChangedTo: s.edges.priceChanged ? productById(s.swapChoice).price + PRICE_BUMP : undefined,
      soldOut: s.edges.soldOut,
      cutOffPassed: s.edges.cutOffPassed,
    },
  )

/** A1 / A2 / A3 / W1: move the scenario clock back to the last pre-cut-off moment if needed (logic/reducer appPoint). */
export function useEnterApp() {
  useEffect(() => dispatch({ type: 'enterApp' }), [])
}

// Dev only: lets scripts/checkout-states.mjs change state while a screen is open (e.g. price moves before Pay).
if (import.meta.env.DEV) (window as unknown as { __proto?: { dispatch: typeof dispatch } }).__proto = { dispatch }

import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { initialState, nowOf, reducer, type Action, type ProtoState } from '../logic/reducer'
import { canShowCard } from '../logic/caps'
import { checkout, cutoffFor } from '../logic/checkout'
import { CHANGED_PRICE } from '../logic/scenario'
import { glance2Variant, shouldShowGlance2, voteSummary } from '../logic/votes'
import type { OwnedItem, Product } from '../logic/types'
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
      version: 1,
      storage: createJSONStorage(() => safeStorage),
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

export const selectVotes = (s: ProtoState) =>
  voteSummary(s.votes, look.family.length, { now: nowOf(s), sentAt: s.votesSentAt })

export const selectCard = (s: ProtoState) => canShowCard(s.cardHistory, nowOf(s), s.settings, s.eventId)

export const selectGlance2 = (s: ProtoState) => {
  const v = selectVotes(s)
  const cutoffPassed = s.edges.cutOffPassed
  return {
    show: !cutoffPassed && shouldShowGlance2(v, nowOf(s), CUTOFF, s.purchased),
    variant: glance2Variant(v),
  }
}

/** The "price changed" edge raises the chosen piece by the same ₹60 as the copy (₹2,239 → ₹2,299). */
const PRICE_BUMP = CHANGED_PRICE - products[0].price

export const selectCheckout = (s: ProtoState) =>
  checkout(
    {
      product: productById(s.swapChoice),
      size: look.user.size,
      ownedInLook: (look.owned as OwnedItem[]).filter((o) => o.usedIn.includes('sangeet')),
      catalog: products,
      now: nowOf(s),
      cutoff: CUTOFF,
    },
    {
      priceChangedTo:
        s.edges.priceChanged && !s.edges.soldOut ? productById(s.swapChoice).price + PRICE_BUMP : undefined,
      soldOut: s.edges.soldOut,
      cutOffPassed: s.edges.cutOffPassed,
    },
  )

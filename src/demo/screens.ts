/** Every route in BUILD_KIT §3, used by the router and the reviewer jump list. */
export type ScreenDef = {
  id: string
  path: string
  name: string
  /** Gated lock moments: the jump list sets up what they need first (reviewer only). */
  setup?: 'ls2' | 'ls3'
}

export const phoneScreens: ScreenDef[] = [
  { id: 'LS1', path: '/lock/1', name: 'Lock screen · Sat 28 Nov, 7:42 pm · Glance 1' },
  { id: 'LS2', path: '/lock/2', name: 'Lock screen · Mon 30 Nov, 6:58 pm · Glance 2', setup: 'ls2' },
  { id: 'LS3', path: '/lock/3', name: 'Lock screen · Sat 5 Dec, 5:00 pm · reminder', setup: 'ls3' },
  { id: 'LS0', path: '/lock/0', name: 'Lock screen · after the event' },
  { id: 'A0', path: '/app/consent', name: 'One-time opt-in' },
  { id: 'A1', path: '/app/look', name: 'Look hub' },
  { id: 'A1w', path: '/app/look?sheet=worth', name: 'Look hub · Worth it?' },
  { id: 'A1f', path: '/app/look?sheet=fit', name: 'Look hub · Will it fit?' },
  { id: 'A1s', path: '/app/look?sheet=swap', name: 'Look hub · Swap jacket' },
  { id: 'A1n', path: '/app/look?sheet=notme', name: "Look hub · Doesn't look like me" },
  { id: 'A2', path: '/app/ask', name: 'Ask the family' },
  { id: 'A3', path: '/app/checkout', name: 'Checkout' },
  { id: 'A4', path: '/app/ordered', name: 'Ordered' },
  { id: 'A5', path: '/app/settings', name: 'Glance AI settings' },
  { id: 'W1', path: '/v/sanjay', name: 'Family vote page' },
]

export const pageScreens: ScreenDef[] = [
  { id: 'CASE', path: '/case', name: 'Case study' },
  { id: 'DS', path: '/ds', name: 'Design system' },
]

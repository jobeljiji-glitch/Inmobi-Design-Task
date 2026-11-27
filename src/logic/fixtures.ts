// Test fixtures built from src/data/look.json (test-only; not imported by the app).
import look from '../data/look.json'
import { initialSettings } from './reducer'
import type { LookEvent, OwnedItem, Product, Settings } from './types'

export const event: LookEvent = look.event
export const products: Product[] = look.products
export const owned: OwnedItem[] = look.owned
export const j1 = products[0]
export const j2 = products[1]
export const j3 = products[2]
export const family = look.family.map((f) => f.id)

export const settings = (patch: Partial<Settings> = {}): Settings => ({ ...initialSettings, ...patch })

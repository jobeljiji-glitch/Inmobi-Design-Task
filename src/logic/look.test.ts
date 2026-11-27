import { describe, expect, it } from 'vitest'
import { heroFor, illustrativeHistory } from './look'
import { initialState, reducer, type Action, type ProtoState } from './reducer'
import { j1, j2, j3 } from './fixtures'

const run = (...actions: Action[]): ProtoState => actions.reduce(reducer, initialState)

describe('heroFor', () => {
  it('sangeet uses each jacket’s own render (03/04/05)', () => {
    expect(heroFor(j1, 'sangeet', false)).toEqual({ render: '03-sangeet-j1', alt: 'sangeet', recrop: false })
    expect(heroFor(j2, 'sangeet', false).render).toBe('04-sangeet-j2')
    expect(heroFor(j3, 'sangeet', false).render).toBe('05-sangeet-j3')
  })
  it('wedding uses 06 for j1', () => {
    expect(heroFor(j1, 'wedding', false)).toEqual({ render: '06-wedding-j1', alt: 'wedding', recrop: false })
  })
  it('wedding falls back to the swapped jacket’s sangeet render, with the sangeet alt', () => {
    expect(heroFor(j2, 'wedding', false)).toEqual({ render: '04-sangeet-j2', alt: 'sangeet', recrop: false })
  })
  it('after Not me, j1 sangeet shows the regenerated render (10)', () => {
    expect(heroFor(j1, 'sangeet', true)).toEqual({ render: '10-regenerated-j1', alt: 'sangeet', recrop: false })
  })
  it('after Not me, renders without a regenerated version are re-cropped', () => {
    expect(heroFor(j2, 'sangeet', true)).toEqual({ render: '04-sangeet-j2', alt: 'sangeet', recrop: true })
    expect(heroFor(j1, 'wedding', true)).toEqual({ render: '06-wedding-j1', alt: 'wedding', recrop: true })
  })
})

describe('illustrativeHistory', () => {
  it('j1 is flat at ₹1,699', () => {
    const h = illustrativeHistory(j1)
    expect(h.length).toBeGreaterThan(1)
    expect(new Set(h)).toEqual(new Set([1699]))
  })
  it('other jackets are flat at their own price', () => {
    expect(new Set(illustrativeHistory(j2))).toEqual(new Set([1899]))
  })
})

describe('look-hub state', () => {
  it('owned-works edge toggles', () => {
    expect(run({ type: 'setEdge', edge: 'ownedWorks', value: true }).edges.ownedWorks).toBe(true)
  })
  it('Not me retires the preview; reset brings it back', () => {
    const s = run({ type: 'retirePreview' })
    expect(s.previewRetired).toBe(true)
    expect(reducer(s, { type: 'reset' }).previewRetired).toBe(false)
  })
  it('swap then undo returns to j1', () => {
    expect(run({ type: 'swap', productId: 'j3' }, { type: 'undo' }).swapChoice).toBe('j1')
  })
})

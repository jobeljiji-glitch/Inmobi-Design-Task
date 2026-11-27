import { describe, expect, it } from 'vitest'
import { formatINR } from './money'

describe('formatINR', () => {
  it('formats product prices', () => {
    expect(formatINR(1699)).toBe('₹1,699')
    expect(formatINR(1819)).toBe('₹1,819')
    expect(formatINR(850)).toBe('₹850')
  })
  it('uses Indian grouping (lakhs, crores)', () => {
    expect(formatINR(123456)).toBe('₹1,23,456')
    expect(formatINR(12345678)).toBe('₹1,23,45,678')
  })
  it('has no decimals and handles 0 and negatives', () => {
    expect(formatINR(1699.6)).toBe('₹1,700')
    expect(formatINR(0)).toBe('₹0')
    expect(formatINR(-60)).toBe('-₹60')
  })
})

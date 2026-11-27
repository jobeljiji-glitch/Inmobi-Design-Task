import { describe, expect, it } from 'vitest'
import { formatINR } from './money'

describe('formatINR', () => {
  it('formats product prices', () => {
    expect(formatINR(2239)).toBe('₹2,239')
    expect(formatINR(1679)).toBe('₹1,679')
    expect(formatINR(850)).toBe('₹850')
  })
  it('uses Indian grouping (lakhs, crores)', () => {
    expect(formatINR(123456)).toBe('₹1,23,456')
    expect(formatINR(12345678)).toBe('₹1,23,45,678')
  })
  it('has no decimals and handles 0 and negatives', () => {
    expect(formatINR(2239.6)).toBe('₹2,240')
    expect(formatINR(0)).toBe('₹0')
    expect(formatINR(-60)).toBe('-₹60')
  })
})

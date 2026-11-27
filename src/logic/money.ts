/** ₹ with Indian digit grouping, integer rupees: 2239 → "₹2,239", 123456 → "₹1,23,456". */
export function formatINR(n: number): string {
  const sign = n < 0 ? '-' : ''
  const s = String(Math.round(Math.abs(n)))
  const last3 = s.slice(-3)
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')
  return `${sign}₹${rest ? `${rest},${last3}` : last3}`
}

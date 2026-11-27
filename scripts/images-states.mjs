// Step-08 screenshots: every screen with a real image, plus the network check (WebP only, LS1 → A1 reuses the hero).
// Usage: PORT=5173 node scripts/images-states.mjs
import { chromium } from '@playwright/test'
const port = process.env.PORT ?? '5173'
const base = `http://localhost:${port}/Inmobi-Design-Task/#/`
const browser = await chromium.launch()
const wait = (p, ms = 500) => p.waitForTimeout(ms)
const shot = async (name, route, fn = async () => {}, { w = 360, h = 800 } = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3 })
  const page = await ctx.newPage()
  const imgs = []
  page.on('request', (r) => r.resourceType() === 'image' && !r.url().startsWith('data:') && imgs.push(r.url().split('/img/')[1]))
  await page.goto(base + 'lock/1', { waitUntil: 'networkidle' })
  await page.evaluate(() => localStorage.clear())
  await page.goto(base + route, { waitUntil: 'networkidle' })
  await page.reload({ waitUntil: 'networkidle' })
  await fn(page)
  await wait(page)
  await page.screenshot({ path: `shots/${name}.png` })
  console.log(`shots/${name}.png  imgs=${[...new Set(imgs)].join(' ')}`)
  await ctx.close()
}
const dispatch = (p, a) => p.evaluate((a) => window.__proto.dispatch(a), a)
await shot('08-ls1', 'lock/1')
await shot('08-ls2', 'lock/2')
await shot('08-ls3', 'lock/3', (p) => dispatch(p, { type: 'purchase', productId: 'j1', price: 1699 }).then(() => dispatch(p, { type: 'setRemindMe', value: true })))
await shot('08-ls0', 'lock/0')
await shot('08-a1', 'app/look')
await shot('08-a1-notme', 'app/look', (p) => dispatch(p, { type: 'retirePreview' }))
await shot('08-a1-412', 'app/look', undefined, { w: 412, h: 915 })
await shot('08-a2', 'app/ask')
await shot('08-a4', 'app/ordered', (p) => dispatch(p, { type: 'purchase', productId: 'j1', price: 1699 }))
await shot('08-w1', 'v/sanjay')
await shot('08-ls1-412', 'lock/1', undefined, { w: 412, h: 915 })
await browser.close()

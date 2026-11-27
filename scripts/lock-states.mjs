// Screenshots of lock-screen states that need interaction. Usage: PORT=5199 node scripts/lock-states.mjs
import { chromium } from '@playwright/test'
const port = process.env.PORT ?? '5173'
const base = `http://localhost:${port}/Inmobi-Design-Task/#/`
const browser = await chromium.launch()
const shot = async (name, fn, { w = 360, h = 800, reduce = false } = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, reducedMotion: reduce ? 'reduce' : 'no-preference' })
  const page = await ctx.newPage()
  await page.goto(base + 'lock/1', { waitUntil: 'networkidle' })
  await page.evaluate(() => localStorage.clear())
  await page.goto(base + 'lock/1', { waitUntil: 'networkidle' })
  await page.reload({ waitUntil: 'networkidle' })
  await fn(page)
  await page.screenshot({ path: `shots/${name}.png` })
  console.log(`shots/${name}.png  url=${page.url()}`)
  await ctx.close()
}
const wait = (p, ms = 500) => p.waitForTimeout(ms)
await shot('03-ls1-notnow', async (p) => { await p.getByRole('button', { name: 'Not now' }).click(); await wait(p) })
await shot('03-ls1-menu', async (p) => { await p.getByRole('button', { name: 'More options' }).click(); await wait(p) })
await shot('03-ls1-longpress', async (p) => {
  const b = await p.locator('article').first().boundingBox()
  await p.mouse.move(b.x + 40, b.y + 90); await p.mouse.down(); await wait(p, 650); await p.mouse.up(); await wait(p)
})
await shot('03-ls1-fewer', async (p) => {
  await p.getByRole('button', { name: 'More options' }).click(); await wait(p, 400)
  await p.getByRole('button', { name: 'Fewer like this' }).click(); await wait(p)
})
await shot('03-ls1-cricket', async (p) => {
  const b = await p.locator('article').first().boundingBox()
  await p.mouse.move(b.x + 300, b.y + 60); await p.mouse.down()
  for (let i = 1; i <= 10; i++) await p.mouse.move(b.x + 300 - i * 20, b.y + 60)
  await p.mouse.up(); await wait(p, 800)
})
await shot('03-ls1-hidephoto', async (p) => {
  await p.evaluate(() => { const k = 'glance-stylist-proto'; const v = JSON.parse(localStorage.getItem(k)); v.state.settings.hidePhoto = true; localStorage.setItem(k, JSON.stringify(v)) })
  await p.reload({ waitUntil: 'networkidle' }); await wait(p)
})
await shot('03-ls1-unlock-pulse', async (p) => { await p.getByRole('button', { name: 'See the look' }).click(); await wait(p, 250) })
await shot('03-ls1-unlock-expand', async (p) => { await p.getByRole('button', { name: 'See the look' }).click(); await wait(p, 650) })
await shot('03-ls1-unlock-done', async (p) => { await p.getByRole('button', { name: 'See the look' }).click(); await wait(p, 1300) })
await shot('03-ls1-reduced', async (p) => { await p.getByRole('button', { name: 'See the look' }).click(); await wait(p, 100) }, { reduce: true })
await shot('03-ls1-keyboard', async (p) => {
  for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); if (await p.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'More options')) break }
  await p.keyboard.press('Enter'); await wait(p)
})
await shot('03-ls1-text200', async (p) => { await p.addStyleTag({ content: 'html { font-size: 200% !important; }' }); await wait(p) })
await shot('03-ls1-text200-scrolled', async (p) => {
  await p.addStyleTag({ content: 'html { font-size: 200% !important; }' }); await wait(p)
  await p.evaluate(() => { document.querySelectorAll('main *').forEach((el) => { if (el.scrollHeight > el.clientHeight + 4 && getComputedStyle(el).overflowY === 'auto') el.scrollTop = 9999 }) }); await wait(p)
})
await browser.close()

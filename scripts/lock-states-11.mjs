// Step 11 lock-screen states (notification card). Usage: PORT=5175 node scripts/lock-states-11.mjs [--412]
// Writes shots/11/lock-*.png and prints the card box + action checks.
import { chromium } from '@playwright/test'
const port = process.env.PORT ?? '5173'
const base = `http://localhost:${port}/Inmobi-Design-Task/#/`
const big = process.argv.includes('--412')
const [W, H] = big ? [412, 915] : [360, 800]
const sfx = big ? '-412' : ''
const browser = await chromium.launch()
const d = (p, a) => p.evaluate((a) => window.__proto.dispatch(a), a)
const shot = async (name, setup, fn, { text200 = false, reduce = false } = {}) => {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, reducedMotion: reduce ? 'reduce' : 'no-preference' })
  const p = await ctx.newPage()
  await p.goto(base + 'lock/1', { waitUntil: 'load' })
  await p.evaluate(() => localStorage.clear())
  await p.reload({ waitUntil: 'load' })
  await p.waitForTimeout(400)
  if (setup) await setup(p)
  if (text200) await p.addStyleTag({ content: 'html { font-size: 200% !important; }' })
  await p.waitForTimeout(500)
  const out = fn ? await fn(p) : undefined
  await p.screenshot({ path: `shots/11/lock-${name}${sfx}.png` })
  console.log(name, out ?? '')
  await ctx.close()
}
const box = (p) => p.locator('article').first().boundingBox()
const wait = (p, ms = 500) => p.waitForTimeout(ms)

await shot('ls1', null, async (p) => ({ card: await box(p) }))
await shot('swipe', null, async (p) => {
  const b = await box(p)
  await p.mouse.move(b.x + 60, b.y + 20); await p.mouse.down()
  for (let i = 1; i <= 10; i++) await p.mouse.move(b.x + 60 + i * 22, b.y + 22)
  await p.mouse.up(); await wait(p, 700)
  return { snackbar: await p.getByRole('status').first().innerText().catch(() => '') }
})
await shot('keyboard', null, async (p) => {
  for (let i = 0; i < 6; i++) await p.keyboard.press('Tab')
  return { focused: await p.evaluate(() => document.activeElement?.textContent) }
})
await shot('longpress', null, async (p) => {
  const b = await box(p)
  await p.mouse.move(b.x + 40, b.y + 50); await p.mouse.down(); await wait(p, 650); await p.mouse.up(); await wait(p)
})
await shot('cricket', null, async (p) => { await p.getByRole('button', { name: 'Glance card 2 of 2' }).click(); await wait(p, 700) })
await shot('ls2', async (p) => {
  await d(p, { type: 'sendToFamily' })
  await d(p, { type: 'simulateFamilyVotes', memberIds: ['m1', 'm2', 'm3'] })
  await p.goto(base + 'lock/2'); await wait(p, 600)
})
await shot('ls3', async (p) => {
  await d(p, { type: 'purchase', productId: 'j1', price: 1699 }); await d(p, { type: 'setRemindMe', value: true })
  await p.goto(base + 'lock/3'); await wait(p, 600)
})
await shot('ambient', async (p) => { await d(p, { type: 'setSettings', patch: { showMode: 'less' } }); await p.reload(); await wait(p, 600) })
await shot('hidephoto', async (p) => { await d(p, { type: 'setSettings', patch: { hidePhoto: true } }); await p.reload(); await wait(p, 600) })
await shot('unlock-expand', null, async (p) => { await p.getByRole('button', { name: 'See the look' }).click(); await wait(p, 650) })
await shot('text200', null, null, { text200: true })
await browser.close()

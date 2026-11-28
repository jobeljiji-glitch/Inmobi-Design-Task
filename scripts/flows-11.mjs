// Step 11: walk the 90-second happy path and every A1 sheet, screenshotting each step into shots/11/flow-*.png.
// Usage: PORT=5175 node scripts/flows-11.mjs [--412]
import { chromium } from '@playwright/test'
import { copyFileSync } from 'node:fs'
const port = process.env.PORT ?? '5173'
const base = `http://localhost:${port}/Inmobi-Design-Task/#/`
const big = process.argv.includes('--412')
const [W, H] = big ? [412, 915] : [360, 800]
const sfx = (big ? '-412' : '') + (process.argv.includes('--reduce') ? '-reduce' : '')
const browser = await chromium.launch()
const reduce = process.argv.includes('--reduce')
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, reducedMotion: reduce ? 'reduce' : 'no-preference' })
const p = await ctx.newPage()
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
let n = 0
/** `after` also saves the shot as shots/11/after-<id>.png: A3 / A4 are only shot through the happy path (11f). */
const shot = async (name, after) => {
  await p.waitForTimeout(650)
  const path = `shots/11/flow-${String(++n).padStart(2, '0')}-${name}${sfx}.png`
  await p.screenshot({ path })
  if (after && !sfx.includes('reduce')) copyFileSync(path, `shots/11/after-${after}${big ? '-412' : ''}.png`)
  console.log(n, name, p.url().split('#')[1])
}
const tap = (name, role = 'button') => p.getByRole(role, { name, exact: true }).first().click()
const esc = () => p.keyboard.press('Escape')

await p.goto(base + 'lock/1', { waitUntil: 'load' })
await p.evaluate(() => localStorage.clear())
await p.reload({ waitUntil: 'load' })
await shot('ls1')
await tap('More options').catch(async () => {
  const b = await p.locator('article').first().boundingBox()
  await p.mouse.move(b.x + 40, b.y + 50); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up()
})
await shot('longpress-menu')
await esc()
await tap('See the look')
await p.waitForTimeout(1200)
await shot('a1')
await tap('Wedding', 'radio'); await shot('a1-wedding'); await tap('Sangeet', 'radio')
await tap('Worth it?'); await shot('sheet-worth'); await esc()
await tap('Fit: L'); await shot('sheet-fit')
await tap("Doesn't look like me?"); await shot('sheet-notme'); await esc()
await tap('Why this'); await shot('sheet-why'); await esc()
await p.getByRole('radio', { name: /A step further/ }).click(); await shot('a1-swapped')
await tap('Undo'); await p.waitForTimeout(300)
await tap('Ask family'); await shot('a2')
await tap('Send to WhatsApp'); await shot('share-sheet')
await tap('WhatsApp'); await shot('chat')
await tap('Send'); await shot('chat-sent')
await tap('Back to Glance'); await shot('a1-waiting')
await p.evaluate(() => {
  window.__proto.dispatch({ type: 'simulateFamilyVotes', memberIds: ['f1', 'f2', 'f3'] })
})
await shot('a1-approved')
await p.getByRole('button', { name: /^Buy in L/ }).click(); await shot('a3', 'A3')
await p.getByRole('button', { name: /^Pay / }).click(); await shot('upi')
await p.getByRole('button', { name: /^UPI app 1/ }).click(); await p.waitForTimeout(1400); await shot('a4', 'A4')
await tap('Done'); await p.waitForTimeout(800); await shot('after-done')
console.log('errors:', errors.length ? errors : 'none')
await browser.close()

// Step 14 screenshots at 360 × 800 (dev server only: uses window.__proto). Output: shots/14/*.png
// Usage: node scripts/shots-14.mjs [baseUrl]
import { chromium } from '@playwright/test'
const base = process.argv[2] ?? 'http://localhost:5173/Inmobi-Design-Task/'
const browser = await chromium.launch()
const family = ['f1', 'f2', 'f3']
const shots = [
  ['a1-asks-first', 'app/look', []],
  ['a1-decides-alone', 'app/look', [{ type: 'setSettings', patch: { decisionStyle: 'decidesAlone' } }]],
  ['a1-after-yes', 'app/look', [{ type: 'sendToGroup' }, { type: 'simulateVotes', memberIds: family }]],
  ['a2', 'app/ask', []],
  ['a2-change', 'app/ask', [], async (p) => { await p.getByRole('button', { name: /Change who you ask/ }).click(); await p.waitForTimeout(500) }],
  ['a2-work', 'app/ask', [{ type: 'setAskGroup', groupId: 'work' }]],
  ['ls2-yes', 'lock/2', [{ type: 'prepareJump', to: 'ls2', memberIds: family }]],
  ['ls2-another', 'lock/2', [{ type: 'setEdge', edge: 'familyTryAnother', value: true }, { type: 'prepareJump', to: 'ls2', memberIds: family }]],
  ['w1', 'v/sanjay', [{ type: 'sendToGroup' }]],
]
for (const [name, route, actions, after] of shots) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(base + '#/', { waitUntil: 'networkidle' })
  await page.evaluate((as) => as.forEach((a) => window.__proto.dispatch(a)), actions)
  await page.goto(base + '#/' + route, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  if (after) await after(page)
  await page.screenshot({ path: `shots/14/${name}.png` })
  console.log(name, errors.length ? errors : 'ok')
  await ctx.close()
}
await browser.close()

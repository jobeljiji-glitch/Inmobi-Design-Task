// Step 13 screenshots: sold-out choice, LS2 try-another, jump-list set-ups, owned banner, commerce sheets.
// Usage: node scripts/shots-13.mjs [only-name-substring]   (PORT defaults to 5173). Writes shots/13/*.png.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const port = process.env.PORT ?? '5173'
const base = `http://localhost:${port}/Inmobi-Design-Task/#/`
const only = process.argv[2]
const KEY = 'glance-stylist-proto'
mkdirSync('shots/13', { recursive: true })
const browser = await chromium.launch()

const shot = async (name, route, patch, fn, { w = 360, h = 800 } = {}) => {
  if (only && !name.includes(only)) return
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(e.message))
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.evaluate(() => localStorage.clear())
  await page.goto(base + 'lock/1', { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  if (patch)
    await page.evaluate(
      ([k, p]) => {
        const v = JSON.parse(localStorage.getItem(k))
        new Function('s', p)(v.state)
        localStorage.setItem(k, JSON.stringify(v))
      },
      [KEY, patch],
    )
  await page.goto('about:blank')
  await page.goto(base + route, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  let note = ''
  if (fn) note = (await fn(page)) ?? ''
  await page.screenshot({ path: `shots/13/${name}.png` })
  console.log(`shots/13/${name}.png  url=${page.url()} ${note} ${errs.length ? 'ERRORS ' + errs.join(' | ') : ''}`)
  await ctx.close()
}

const votes = (choices) =>
  `s.votesSentAt='2026-11-28T19:42'; s.votes=${JSON.stringify(choices)}.map((c,i)=>({memberId:'f'+(i+1),choice:c,at:'2026-11-28T20:00'}))`
const payState = async (p) => `pay-disabled=${await p.getByRole('button', { name: /^Pay / }).isDisabled()}`

await shot('a3-soldout', 'app/checkout', 's.edges.soldOut=true', payState)
await shot('a3-soldout-picked', 'app/checkout', 's.edges.soldOut=true', async (p) => {
  await p.getByText('Black wool · ₹1,819').click()
  await p.waitForTimeout(300)
  return payState(p)
})
await shot('ls2-another', 'lock/2', votes(['tryAnother', 'tryAnother', 'yes']))
await shot('a1-owned', 'app/look', 's.edges.ownedWorks=true')
for (const [id, label] of [['LS2', /sets up votes/], ['LS3', /sets up order/]])
  await shot(`jump-${id}`, 'lock/1', null, async (p) => {
    await p.getByRole('button', { name: 'Open demo controls' }).click()
    await p.waitForTimeout(400)
    await p.getByRole('link', { name: label }).click()
    await p.waitForTimeout(900)
    return `card=${await p.getByText('Styled by Glance AI').count()}`
  })
await shot('a3', 'app/checkout', null)
await shot('a3-handoff', 'app/checkout', null, async (p) => {
  await p.getByRole('button', { name: /Continue there/ }).click()
  await p.waitForTimeout(500)
})
await shot('a1-strip', 'app/look', null)
await shot('a1-more', 'app/look', null, async (p) => {
  await p.getByRole('button', { name: /More on Myntra/ }).click()
  await p.waitForTimeout(500)
})
await browser.close()

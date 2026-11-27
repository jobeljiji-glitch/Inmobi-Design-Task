// Screenshots of LS2 → A3 → A3u → A4 → LS3 / LS0 and the checkout edge states.
// Usage: node scripts/checkout-states.mjs [only-name-substring]   (PORT defaults to 5173)
import { chromium } from '@playwright/test'
const port = process.env.PORT ?? '5173'
const base = `http://localhost:${port}/Inmobi-Design-Task/#/`
const only = process.argv[2]
const KEY = 'glance-stylist-proto'
const browser = await chromium.launch()

/** Fresh state, then `patch(state)` applied to the persisted store before loading `route`. */
const shot = async (name, route, patch, fn, { w = 360, h = 800 } = {}) => {
  if (only && !name.includes(only)) return
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.evaluate(() => localStorage.clear())
  await page.goto(base + 'lock/1', { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  if (patch)
    await page.evaluate(
      ([k, p]) => {
        const v = JSON.parse(localStorage.getItem(k))
        // eslint-disable-next-line no-new-func
        new Function('s', p)(v.state)
        localStorage.setItem(k, JSON.stringify(v))
      },
      [KEY, patch],
    )
  // Leave the app first, so the live store can't write its old state over the patch.
  await page.goto('about:blank')
  await page.goto(base + route, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  if (fn) await fn(page)
  await page.screenshot({ path: `shots/${name}.png` })
  console.log(`shots/${name}.png  url=${page.url()}`)
  await ctx.close()
}

const votes = (choices) =>
  `s.votesSentAt='2026-11-29T19:42'; s.votes=${JSON.stringify(choices)}.map((c,i)=>({memberId:'f'+(i+1),choice:c,at:'2026-11-29T20:00'}))`
const bought = (remind) => `s.purchased=true; s.purchasedId='j1'; s.purchasedPrice=1699; s.remindMe=${remind}`
const wait = (p, ms = 500) => p.waitForTimeout(ms)

await shot('06-ls2-yes3', 'lock/2', votes(['yes', 'yes', 'yes']))
await shot('06-ls2-yes1', 'lock/2', votes(['yes']))
await shot('06-ls2-yes2', 'lock/2', votes(['yes', 'yes']))
await shot('06-ls2-another', 'lock/2', votes(['tryAnother', 'tryAnother', 'yes']))
await shot('06-a3', 'app/checkout', null)
await shot('06-a3-full', 'app/checkout', null, null, { h: 1100 })
await shot('06-a3-price', 'app/checkout', 's.edges.priceChanged=true')
await shot('06-a3-soldout', 'app/checkout', 's.edges.soldOut=true', null, { h: 1100 })
await shot('06-a3-late', 'app/checkout', 's.edges.cutOffPassed=true')
await shot('06-a3-recheck', 'app/checkout', null, async (p) => {
  // The price moves while he is on the page (reviewer toggle), then he taps Pay.
  await p.evaluate(() => window.__proto.dispatch({ type: 'setEdge', edge: 'priceChanged', value: true }))
  await wait(p, 200)
  await p.getByRole('button', { name: /^Pay / }).click()
  await wait(p)
})
await shot('06-a3u', 'app/checkout', null, async (p) => {
  await p.getByRole('button', { name: /^Pay / }).click()
  await wait(p, 700)
})
await shot('06-a3u-processing', 'app/checkout', null, async (p) => {
  await p.getByRole('button', { name: /^Pay / }).click()
  await wait(p, 600)
  await p.getByRole('button', { name: /UPI app 1/ }).click()
  await wait(p, 300)
})
await shot('06-a4', 'app/checkout', null, async (p) => {
  await p.getByRole('button', { name: /^Pay / }).click()
  await wait(p, 600)
  await p.getByRole('button', { name: /UPI app 1/ }).click()
  await wait(p, 1800)
})
await shot('06-a4-full', 'app/ordered', bought(true), null, { h: 1100 })
await shot('06-a4-412', 'app/ordered', bought(false), null, { w: 412, h: 915 })
await shot('06-a3-412', 'app/checkout', null, null, { w: 412, h: 915 })
await shot('06-ls3', 'lock/3', bought(true))
await shot('06-ls3-noremind', 'lock/3', bought(false))
await shot('06-ls0', 'lock/0', bought(true))
await browser.close()

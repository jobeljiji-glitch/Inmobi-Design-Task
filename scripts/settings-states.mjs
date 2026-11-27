// Screenshots for step 07: A0, A5, the lock screen in each privacy mode, the Demo sheet and the laptop panel.
// Usage: node scripts/settings-states.mjs [only-name-substring]   (PORT defaults to 5173)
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
  await page.goto('about:blank')
  await page.goto(base + route, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  if (fn) await fn(page)
  await page.screenshot({ path: `shots/${name}.png` })
  console.log(`shots/${name}.png  url=${page.url()}`)
  await ctx.close()
}

await shot('07-a0', 'app/consent', null)
await shot('07-a0-learn', 'app/consent', 's.settings.consent.calendar=false', async (p) => {
  await p.getByRole('button', { name: 'Learn more' }).first().click()
  await p.waitForTimeout(200)
})
await shot('07-a5', 'app/settings', null)
await shot('07-a5-focusoff', 'app/settings?focus=off', null)
await shot('07-a5-412', 'app/settings', null, null, { w: 412, h: 915 })
await shot('07-ls1-moments', 'lock/1', null)
await shot('07-ls1-less', 'lock/1', "s.settings.showMode='less'")
await shot('07-ls1-off', 'lock/1', "s.settings.showMode='off'")
await shot('07-ls1-hide', 'lock/1', 's.settings.hidePhoto=true')
await shot('07-ls1-nocalendar', 'lock/1', 's.settings.consent.calendar=false')
await shot('07-ls1-nophoto', 'lock/1', 's.settings.consent.photo=false')
await shot('07-demo-sheet', 'app/settings', null, async (p) => {
  await p.getByRole('button', { name: 'Open demo controls' }).click()
  await p.waitForTimeout(500)
})
await shot('07-laptop', 'lock/1', null, null, { w: 1280, h: 900 })
await shot('07-laptop-a5', 'app/settings', null, null, { w: 1280, h: 900 })
await browser.close()

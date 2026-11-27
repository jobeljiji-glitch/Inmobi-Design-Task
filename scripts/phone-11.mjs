// Step 11e: real-phone rendering. Shoots routes at 360 × 800 (phone mode, no frame) with a simulated 28 / 20 dp
// safe-area inset, in browser mode and as an installed full-screen app, plus the laptop frame at 1280 × 900.
// Prints theme-color and whether the mock bars are visible. Usage: PORT=5175 node scripts/phone-11.mjs
import { chromium } from '@playwright/test'
const port = process.env.PORT ?? '5173'
const base = `http://localhost:${port}/Inmobi-Design-Task/#/`
const browser = await chromium.launch()
const ROUTES = [['LS1', 'lock/1'], ['A1', 'app/look'], ['A3', 'app/checkout'], ['A5', 'app/settings'], ['W1', 'v/sanjay']]
// env() can't be emulated, so the inset is simulated by setting the variables the CSS derives from it.
const INSET = ':root { --status-h: 28px !important; --gesture-h: 20px !important; }'

const run = async (label, viewport, css) => {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2 })
  const p = await ctx.newPage()
  await p.goto(base + 'lock/1', { waitUntil: 'load' })
  await p.evaluate(() => localStorage.clear())
  for (const [id, r] of ROUTES) {
    await p.goto(base + r, { waitUntil: 'load' })
    if (css) await p.addStyleTag({ content: css })
    await p.waitForTimeout(700)
    const info = await p.evaluate(() => ({
      theme: document.querySelector('meta[name="theme-color"]')?.content,
      bars: [...document.querySelectorAll('.frame-bar')].filter((e) => getComputedStyle(e).display !== 'none').length,
      demo: (() => {
        const d = document.querySelector('.demo-fab')
        if (!d || getComputedStyle(d).display === 'none') return 'hidden'
        const r = d.getBoundingClientRect()
        return `${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}×${Math.round(r.height)}`
      })(),
      overflowX: document.documentElement.scrollWidth > innerWidth,
    }))
    await p.screenshot({ path: `shots/11/phone-${label}-${id}.png` })
    console.log(label, id, JSON.stringify(info))
  }
  await ctx.close()
}
await run('browser', { width: 360, height: 800 }, INSET)
await run('laptop', { width: 1280, height: 900 })
await browser.close()

// Screenshot every phone route into <dir>/<prefix>-<id>[-412].png (step 11 before/after sets).
// Usage: node scripts/shots-all.mjs <dir> <prefix> [--412] [--only=LS1,A1]
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const args = process.argv.slice(2)
const [dir = 'shots/11', prefix = 'after'] = args.filter((a) => !a.startsWith('--'))
const big = args.includes('--412')
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',')
const base = `http://localhost:${process.env.PORT ?? '5173'}/Inmobi-Design-Task/#/`
const ROUTES = [
  ['LS1', 'lock/1'], ['LS2', 'lock/2'], ['LS3', 'lock/3'], ['LS0', 'lock/0'], ['A0', 'app/consent'],
  ['A1', 'app/look'], ['A1w', 'app/look?sheet=worth'], ['A1f', 'app/look?sheet=fit'], ['A1s', 'app/look?sheet=swap'],
  ['A1n', 'app/look?sheet=notme'], ['A2', 'app/ask'], ['A3', 'app/checkout'], ['A4', 'app/ordered'],
  ['A5', 'app/settings'], ['W1', 'v/sanjay'], ['DS', 'ds'],
].filter(([id]) => !only || only.includes(id))

mkdirSync(dir, { recursive: true })
const browser = await chromium.launch()
const sizes = big ? [[360, 800], [412, 915]] : [[360, 800]]
for (const [w, h] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  for (const [id, r] of ROUTES) {
    await page.goto(base + r, { waitUntil: 'load', timeout: 20000 }).catch((e) => console.log(id, e.message.split('\n')[0]))
    await page.waitForTimeout(900)
    await page.screenshot({ path: `${dir}/${prefix}-${id}${w === 412 ? '-412' : ''}.png` })
  }
  await ctx.close()
}
await browser.close()
console.log('done', dir, ROUTES.length * sizes.length)

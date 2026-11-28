// Fresh gallery captures for /#/case (step 12; A3 checkout added in 13): LS1, A1, Worth it?, W1, LS2 (family said yes), A3, Ordered, LS0,
// plus the before/after pair: shots/11/before-LS1.png (step 10 card) → public/img/case/before-ls1.webp.
// Each shot: fresh context, persisted-store patch, direct load at 360 × 800 (DPR 2), then WebP via sharp:
// public/img/case/<id>.webp (720 w) and <id>-360.webp (360 w). Committed so the Pages build needs no browser.
// Usage: node scripts/case-gallery.mjs   (dev server on PORT, default 5173)
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { existsSync, mkdirSync } from 'node:fs'

const port = process.env.PORT ?? '5173'
const base = `http://localhost:${port}/Inmobi-Design-Task/#/`
const KEY = 'glance-stylist-proto'
const out = 'public/img/case'
mkdirSync(out, { recursive: true })

const votes3 =
  "s.votesSentAt='2026-11-28T19:42'; s.votes=['yes','yes','yes'].map((c,i)=>({memberId:'f'+(i+1),choice:c,at:'2026-11-28T20:00'}))"
const bought = "s.purchased=true; s.purchasedId='j1'; s.purchasedPrice=1699; s.remindMe=true"

const shots = [
  ['ls1', 'lock/1', null],
  ['a1', 'app/look', null],
  ['a1w', 'app/look?sheet=worth', null],
  ['w1', 'v/sanjay', null],
  ['ls2', 'lock/2', votes3],
  ['a3', 'app/checkout', null],
  ['a4', 'app/ordered', bought],
  ['ls0', 'lock/0', bought],
]

const browser = await chromium.launch()
for (const [id, route, patch] of shots) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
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
  // Reviewer-only chip and any focus ring are not part of the product screen.
  await page.addStyleTag({ content: '.demo-fab { display: none !important; }' })
  await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : null))
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(700)
  const png = await page.screenshot()
  await sharp(png).resize(720).webp({ quality: 80 }).toFile(`${out}/${id}.webp`)
  await sharp(png).resize(360).webp({ quality: 80 }).toFile(`${out}/${id}-360.webp`)
  console.log(`${out}/${id}.webp  ←  ${route}`)
  await ctx.close()
}
await browser.close()

const before = 'shots/11/before-LS1.png'
if (existsSync(before)) {
  await sharp(before).resize(720).webp({ quality: 80 }).toFile(`${out}/before-ls1.webp`)
  await sharp(before).resize(360).webp({ quality: 80 }).toFile(`${out}/before-ls1-360.webp`)
  console.log(`${out}/before-ls1.webp  ←  ${before}`)
} else console.log('missing', before)

// B2: worst-case contrast of every text element on the lock screens, measured on the real render.
// For each text element: hide all text, screenshot its box, take the brightest background pixel
// (per luminance), and compute contrast against the element's own computed colour.
// Usage: node scripts/lock-text-contrast.mjs [baseUrl]   → shots/qa/contrast.json
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { writeFileSync, mkdirSync } from 'node:fs'

const base = (process.argv[2] ?? `http://localhost:${process.env.PORT ?? '5173'}/Inmobi-Design-Task/`).replace(/\/?$/, '/')
const KEY = 'glance-stylist-proto'
const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)

// LS2/LS3 need state: votes in, or bought with the reminder on.
const votes = `s.votesSentAt='2026-11-28T19:42'; s.votes=['f1','f2','f3'].map((m)=>({memberId:m,choice:'yes',at:'2026-11-28T20:00'}))`
const SCENES = [
  ['LS1', 'lock/1', null],
  ['LS1-hidephoto', 'lock/1', 's.settings.hidePhoto=true'],
  ['LS2', 'lock/2', votes],
  ['LS3', 'lock/3', `${votes}; s.purchased=true; s.purchasedId='j1'; s.purchasedPrice=1699; s.remindMe=true`],
  ['LS0', 'lock/0', null],
]
const out = { base, scenes: {} }
mkdirSync('shots/qa', { recursive: true })
const browser = await chromium.launch()
for (const [w, h] of [[360, 800], [412, 915]]) {
  for (const [id, route, patch] of SCENES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto(base + '#/lock/1', { waitUntil: 'networkidle' })
    await page.evaluate(() => localStorage.clear())
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForTimeout(300)
    if (patch)
      await page.evaluate(([k, p]) => { const v = JSON.parse(localStorage.getItem(k) ?? 'null'); if (!v) throw new Error('store not persisted'); new Function('s', p)(v.state); localStorage.setItem(k, JSON.stringify(v)) }, [KEY, patch])
    await page.goto('about:blank')
    await page.goto(base + '#/' + route, { waitUntil: 'networkidle' })
    await page.waitForTimeout(800)
    // Leaf text elements inside the phone (not the Demo pill, not icons).
    const items = await page.evaluate(() => {
      const res = []
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      const seen = new Set()
      while (walker.nextNode()) {
        const t = walker.currentNode
        const el = t.parentElement
        if (!t.textContent.trim() || seen.has(el) || el.closest('.icon, .demo-fab, [aria-hidden=true]')) continue
        const r = el.getBoundingClientRect()
        if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) continue
        seen.add(el)
        const c = getComputedStyle(el).color.match(/[\d.]+/g).map(Number)
        res.push({ text: el.textContent.trim().slice(0, 32), box: [r.left, r.top, r.width, r.height].map(Math.round), color: c, size: getComputedStyle(el).fontSize, weight: getComputedStyle(el).fontWeight })
      }
      return res
    })
    await page.addStyleTag({ content: '* { color: transparent !important; text-shadow: none !important; } .icon { visibility: hidden !important; }' })
    await page.waitForTimeout(100)
    const png = await page.screenshot()
    const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true })
    const rows = items.map((it) => {
      const [x0, y0, bw, bh] = it.box
      let worst = 0, px = null
      for (let y = Math.max(0, y0); y < Math.min(info.height, y0 + bh); y++)
        for (let x = Math.max(0, x0); x < Math.min(info.width, x0 + bw); x++) {
          const i = (y * info.width + x) * info.channels
          const L = lum(data[i], data[i + 1], data[i + 2])
          const cr = ratio(L, lum(...it.color.slice(0, 3)))
          if (px === null || cr < worst) { worst = cr; px = [data[i], data[i + 1], data[i + 2]] }
        }
      const large = parseFloat(it.size) >= 24 || (parseFloat(it.size) >= 18.66 && +it.weight >= 700)
      return { text: it.text, worst: +worst.toFixed(2), need: large ? 3 : 4.5, pass: worst >= (large ? 3 : 4.5), bg: px, alpha: it.color[3] ?? 1 }
    })
    out.scenes[`${id}@${w}x${h}`] = rows
    const min = rows.reduce((m, r) => (r.worst < m.worst ? r : m), { worst: 99 })
    console.log(`${id.padEnd(14)} ${w}x${h}  min ${min.worst}:1 ("${min.text}")  fails: ${rows.filter((r) => !r.pass).map((r) => `"${r.text}" ${r.worst}`).join(', ') || 'none'}`)
    await ctx.close()
  }
}
await browser.close()
writeFileSync('shots/qa/contrast.json', JSON.stringify(out, null, 2))

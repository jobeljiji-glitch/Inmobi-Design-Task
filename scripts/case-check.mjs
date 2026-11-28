import { chromium } from '@playwright/test'
const base = `http://localhost:${process.env.PORT ?? '5175'}/Inmobi-Design-Task/#/case`
const browser = await chromium.launch()
for (const w of [360, 1280]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto(base, { waitUntil: 'networkidle' })
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 50)) } window.scrollTo(0, 0) })
  await p.waitForTimeout(800)
  const r = await p.evaluate(() => {
    const main = document.querySelector('main')
    const footer = main.querySelector('footer')
    const clone = main.cloneNode(true)
    clone.querySelector('footer')?.remove()
    clone.querySelectorAll('figcaption, .sr-only, header > div > p:first-child, [role=img]').forEach(n => n.remove())
    const words = (clone.textContent ?? '').replace(/\s+/g, ' ').trim().split(' ').length
    return {
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      imgs: document.images.length,
      noAlt: [...document.images].filter(i => !i.alt).length,
      broken: [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src),
      words, height: document.documentElement.scrollHeight,
      links: [...document.querySelectorAll('a[href]')].map(a => a.href),
    }
  })
  console.log(w, JSON.stringify({ ...r, links: r.links.length }), 'errors', errs)
  if (w === 1280) console.log(r.links.join('\n'))
  await p.screenshot({ path: `shots/12/case-${w}.png`, fullPage: true })
  await ctx.close()
}
await browser.close()

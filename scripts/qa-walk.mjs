// BUILD_KIT §12 QA walk: every §3 route at 360×800 and 412×915, plus the 90-second happy path
// and every reviewer-panel edge toggle. Works against the dev server or the live Pages site.
// Usage: node scripts/qa-walk.mjs [baseUrl] [outDir]
//   node scripts/qa-walk.mjs                                    (http://localhost:5173/Inmobi-Design-Task/)
//   node scripts/qa-walk.mjs https://jobeljiji-glitch.github.io/Inmobi-Design-Task/ shots/live
// Writes <outDir>/<w>x<h>/*.png and <outDir>/results.json. One browser, closed at the end.
import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'

const base = (process.argv[2] ?? `http://localhost:${process.env.PORT ?? '5173'}/Inmobi-Design-Task/`).replace(/\/?$/, '/')
const out = process.argv[3] ?? 'shots/qa'
const look = JSON.parse(readFileSync('src/data/look.json', 'utf8'))
const familyNames = look.family.map((f) => f.name)
const SIZES = [[360, 800], [412, 915]]
const ROUTES = [
  ['R0', ''], ['LS1', 'lock/1'], ['LS2', 'lock/2'], ['LS3', 'lock/3'], ['LS0', 'lock/0'],
  ['A0', 'app/consent'], ['A1', 'app/look'], ['A1w', 'app/look?sheet=worth'], ['A1f', 'app/look?sheet=fit'],
  ['A1s', 'app/look?sheet=swap'], ['A1n', 'app/look?sheet=notme'], ['A2', 'app/ask'], ['A3', 'app/checkout'],
  ['A4', 'app/ordered'], ['A5', 'app/settings'], ['W1', 'v/sanjay'], ['CASE', 'case'], ['DS', 'ds'],
]
// A6: timers / scarcity. "left" alone is too common ("left side"), so it is matched with a count.
const SCARCITY = /\b(hurry|only \d+ left|\d+ left|ends in|last chance|selling fast|limited stock|don't miss)\b|\b\d{1,2}:\d{2}:\d{2}\b/i

const results = { base, at: new Date().toISOString(), sizes: {} }
const browser = await chromium.launch()

/** DOM checks run in the page. */
const audit = (page, isLock) =>
  page.evaluate(
    ({ isLock, familyNames, scarcity }) => {
      const vis = (el) => {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el)
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && r.bottom > 0 && r.top < innerHeight
      }
      const name = (el) => (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
      const ctl = [...document.querySelectorAll('button, a[href], [role=button], [role=switch], input, select')]
        .filter(vis)
        // A native input inside a label row: the row is the target.
        .map((el) => (el.matches('input') && el.closest('label') ? el.closest('label') : el))
        .filter((el, i, a) => a.indexOf(el) === i)
        .filter((el) => {
          if (el.closest('[inert], [aria-hidden=true]')) return false
          const r = el.getBoundingClientRect()
          const x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1), y = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1)
          const top = document.elementFromPoint(x, y)
          return !top || el.contains(top) || top.contains(el)
        })
      const small = ctl
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width < 47.5 || r.height < 47.5)
        // Inline text links inside running copy are exempt (WCAG 2.5.8 inline exception).
        .filter(({ el }) => !(el.tagName === 'A' && getComputedStyle(el).display === 'inline'))
        .map(({ el, r }) => `${name(el)} ${Math.round(r.width)}×${Math.round(r.height)}`)
      const rects = ctl.map((el) => [el, el.getBoundingClientRect()])
      const close = []
      for (let i = 0; i < rects.length; i++)
        for (let j = i + 1; j < rects.length; j++) {
          const [a, ra] = rects[i], [b, rb] = rects[j]
          if (a.contains(b) || b.contains(a)) continue
          const dx = Math.max(0, Math.max(ra.left, rb.left) - Math.min(ra.right, rb.right))
          const dy = Math.max(0, Math.max(ra.top, rb.top) - Math.min(ra.bottom, rb.bottom))
          const big = (r) => r.width >= 47.5 && r.height >= 47.5
          const overlap = dx === 0 && dy === 0 && Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left) > 1 && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 1
          if (overlap || (!(big(ra) && big(rb)) && Math.max(dx, dy) < 7.5)) close.push(`${name(a)} ↔ ${name(b)} ${Math.round(Math.max(dx, dy))}px`)
        }
      const unnamed = ctl.filter((el) => !name(el) && !el.getAttribute('aria-labelledby')).map((el) => el.outerHTML.slice(0, 80))
      const noAlt = [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).map((i) => i.src.split('/').pop())
      const brokenImg = [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src)
      const ligature = [...document.querySelectorAll('.icon')].filter((i) => vis(i) && i.scrollWidth > i.clientWidth + 2).map((i) => i.textContent)
      const iconsReady = document.documentElement.classList.contains('icons-ready')
      const overflowX = document.scrollingElement.scrollWidth > innerWidth + 1
      const text = document.body.innerText
      const scarce = text.match(new RegExp(scarcity, 'i'))?.[0] ?? null
      let lock = null
      if (isLock) {
        const card = document.querySelector('article')
        const ct = card?.innerText ?? ''
        const h = card?.querySelector('h1, h2, h3, [role=heading]')
        const primary = card ? [...card.querySelectorAll('button')].filter(vis).filter((b) => !b.getAttribute('aria-label')) : []
        lock = {
          hasCard: !!card,
          price: /₹/.test(text),
          family: familyNames.filter((n) => new RegExp(`\\b${n}\\b`).test(text)),
          headline: h?.textContent.trim() ?? null,
          headlineWords: h ? h.textContent.trim().split(/\s+/).length : 0,
          headlineLines: h ? Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)) : 0,
          styledBy: /Styled by Glance AI/.test(text),
          buttons: primary.map((b) => name(b)),
          primaryTop: primary[0] ? Math.round(primary[0].getBoundingClientRect().top) : null,
          primaryCenterPct: primary[0] ? Math.round((100 * (primary[0].getBoundingClientRect().top + primary[0].getBoundingClientRect().height / 2)) / innerHeight) : null,
          cardText: ct.replace(/\s+/g, ' ').slice(0, 160),
        }
      }
      return { small, close, unnamed, noAlt, brokenImg, ligature, iconsReady, overflowX, scarce, lock, preview: /Preview, not a photo/.test(text), styledBy: /Styled by Glance AI/.test(text) }
    },
    { isLock, familyNames, scarcity: SCARCITY.source },
  )

const newPage = async (w, h, bad, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, ...opts })
  const page = await ctx.newPage()
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`) })
  page.on('requestfailed', (r) => bad.push(`FAILED ${r.url()} ${r.failure()?.errorText}`))
  page.on('console', (m) => { if (m.type() === 'error') bad.push(`console: ${m.text().slice(0, 160)}`) })
  page.on('pageerror', (e) => bad.push(`pageerror: ${e.message.slice(0, 160)}`))
  return { ctx, page }
}
const settle = (p, ms = 700) => p.waitForTimeout(ms)

for (const [w, h] of SIZES) {
  const dir = `${out}/${w}x${h}`
  mkdirSync(dir, { recursive: true })
  const R = (results.sizes[`${w}x${h}`] = { routes: {}, text200: {}, walk: [], edges: {}, network: [] })

  // 1 · Every route, loaded directly (hash refresh) in a fresh, logged-out context.
  for (const [id, route] of ROUTES) {
    const bad = []
    const { ctx, page } = await newPage(w, h, bad)
    await page.goto(base + '#/' + route, { waitUntil: 'networkidle' })
    await settle(page)
    const a = await audit(page, route.startsWith('lock/'))
    await page.screenshot({ path: `${dir}/${id}.png` })
    R.routes[id] = { ...a, network: bad }
    await ctx.close()
  }

  // 2 · Lock cards at 200 % text.
  for (const n of ['1', '2', '3']) {
    const bad = []
    const { ctx, page } = await newPage(w, h, bad)
    await page.goto(base + '#/lock/' + n, { waitUntil: 'networkidle' })
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
    await settle(page)
    R.text200[`LS${n}`] = await page.evaluate(() => {
      const c = document.querySelector('article')
      if (!c) return { hasCard: false }
      const clipped = [...c.querySelectorAll('*')].filter((e) => !e.closest('.sr-only')).filter((e) => {
        const s = getComputedStyle(e)
        return (s.overflow === 'hidden' || s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none') && e.scrollHeight > e.clientHeight + 2 && e.scrollHeight > 0 && !e.classList.contains('icon')
      })
      const scrollable = (() => { let e = c; while (e) { const s = getComputedStyle(e).overflowY; if (s === 'auto' || s === 'scroll') return true; e = e.parentElement } return false })()
      return { hasCard: true, clipped: clipped.map((e) => e.textContent.slice(0, 30)), scrollable, overflowX: document.scrollingElement.scrollWidth > innerWidth + 1 }
    })
    await page.screenshot({ path: `${dir}/LS${n}-text200.png` })
    await ctx.close()
  }

  // 3 · Happy path by tapping, from a fresh state.
  {
    const bad = []
    const { ctx, page } = await newPage(w, h, bad)
    const step = async (label, fn) => {
      try { await fn(); await settle(page); R.walk.push({ step: label, ok: true, url: page.url().split('#')[1] }) }
      catch (e) { R.walk.push({ step: label, ok: false, err: e.message.split('\n')[0] }) }
      await page.screenshot({ path: `${dir}/walk-${String(R.walk.length).padStart(2, '0')}.png` })
    }
    const tap = (role, name) => page.getByRole(role, { name }).first().click({ timeout: 4000 })
    await page.goto(base + '#/lock/1', { waitUntil: 'networkidle' })
    await step('LS1 → See the look', async () => { await tap('button', 'See the look'); await page.waitForURL(/app\/(look|consent)/, { timeout: 5000 }) })
    if (page.url().includes('consent')) await step('A0 → Continue', () => tap('button', 'Continue'))
    await step('A1 → Worth it?', () => tap('button', /Worth it\?/))
    await step('A1w → Got it', () => tap('button', 'Got it'))
    await step('A1 → Fit', () => tap('button', /^Fit/))
    await step('A1f → Got it', () => tap('button', 'Got it'))
    await step('A1 → Get opinions', async () => { await tap('button', 'Get opinions'); await page.waitForURL(/app\/ask/, { timeout: 4000 }) })
    await step('A2 → Send to WhatsApp', () => tap('button', 'Send to WhatsApp'))
    await step('A2s → WhatsApp target', () => tap('button', /^WhatsApp$/))
    await step('A2s chat → Send', () => tap('button', /^Send$/))
    await step('A2s chat → Back to Glance', async () => { await tap('button', /Back to Glance/); await page.waitForURL(/app.look/, { timeout: 4000 }) })
    await step('W1 → Looks good', async () => { await page.goto(base + '#/v/sanjay'); await settle(page); await tap('button', 'Looks good') })
    await step('LS2 shown with Buy in L', async () => {
      await page.goto(base + '#/lock/2'); await settle(page, 900)
      if (!(await page.getByRole('button', { name: 'Buy in L' }).count())) {
        // Votes are simulated from the reviewer panel when the walk didn't produce 3 of 3.
        await tap('button', 'Open demo controls'); await settle(page)
        await tap('button', 'Simulate votes'); await settle(page, 2000)
        R.walk.push({ step: '  (3 of 3 votes simulated from the reviewer panel: the vote page records one vote)', ok: true })
        await page.keyboard.press('Escape'); await page.goto(base + '#/lock/2'); await settle(page, 900)
      }
      await page.getByRole('button', { name: 'Buy in L' }).waitFor({ timeout: 3000 })
      R.lockLive = { LS2: await audit(page, true) }
      await page.screenshot({ path: `${dir}/LS2-card.png` })
    })
    await step('LS2 → Buy in L', async () => { await tap('button', 'Buy in L'); await page.waitForURL(/checkout/, { timeout: 5000 }) })
    // LS3 is opt-in: he ticks the reminder at checkout (A3), otherwise LS3 stays empty by design.
    await step('A3 → tick reminder', async () => { const cb = page.getByRole('switch', { name: /Remind me/ }); if (!(await cb.isChecked())) await cb.check({ timeout: 4000 }) })
    await step('A3 → Pay', () => tap('button', /^Pay /))
    await step('A3u → UPI app', async () => { await tap('button', /UPI app 1/); await page.waitForURL(/ordered/, { timeout: 8000 }) })
    await step('A4 → Done', () => tap('button', 'Done'))
    await step('LS3', async () => { await page.goto(base + '#/lock/3'); await page.getByRole('button', { name: 'Open look' }).waitFor({ timeout: 3000 }); R.lockLive.LS3 = await audit(page, true); await page.screenshot({ path: `${dir}/LS3-card.png` }) })
    await step('LS0 (stylist gone)', async () => {
      await page.goto(base + '#/lock/0'); await settle(page)
      if (await page.getByText('Styled by Glance AI').count()) throw new Error('stylist card still visible on LS0')
    })
    R.walk.network = bad
    await ctx.close()
  }

  // 4 · Edge toggles through the reviewer panel (Demo pill on the phone).
  const EDGES = [
    ['Price changed', 'app/checkout', /1,759/],
    ['Sold out in L', 'app/checkout', /Maroon is sold out in L/],
    ['Delivery cut-off passed', 'app/checkout', /Nothing can reach you before Friday/],
    ['They say try another', 'app/look', /pick another/i],
    ['Decides alone', 'app/look', /Get opinions\s*Buy in L · ₹1,699/],
    ['Something he owns works', 'app/look', /No need to buy/],
    ['Hide my photo', 'lock/1', null],
    ['Show me less', 'lock/1', null],
  ]
  for (const [label, route, expect] of EDGES) {
    const bad = []
    const { ctx, page } = await newPage(w, h, bad)
    const res = { network: bad }
    try {
      await page.goto(base + '#/' + route, { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: 'Open demo controls' }).click({ timeout: 4000 })
      await settle(page, 500)
      await page.getByRole('switch', { name: new RegExp(label) }).click({ timeout: 4000 })
      await page.keyboard.press('Escape')
      await settle(page, 800)
      if (label === 'They say try another') {
        // The try-another votes come back once the group is asked: simulate them, then look at LS2.
        await page.getByRole('button', { name: 'Open demo controls' }).click({ timeout: 4000 }); await settle(page, 500)
        await page.getByRole('button', { name: 'Simulate votes' }).click({ timeout: 4000 }); await settle(page, 2000)
        await page.keyboard.press('Escape'); await page.goto(base + '#/lock/2'); await settle(page, 900)
      }
      if (label === 'Sold out in L') {
        // Never swapped for him: Pay waits until he picks another jacket.
        if (!(await page.getByRole('button', { name: /^Pay / }).isDisabled())) throw new Error('Pay enabled before a pick')
        await page.getByText(/^Black wool · /).click({ timeout: 4000 }); await settle(page, 400)
        if (await page.getByRole('button', { name: /^Pay ₹1,819/ }).isDisabled()) throw new Error('Pay still disabled after the pick')
      }
      if (label === 'They say try another' && !/suggest another jacket/.test(await page.evaluate(() => document.body.textContent)))
        throw new Error('LS2 sub-line is not "suggest another jacket"')
      const text = await page.evaluate(() => document.body.innerText)
      res.ok = expect ? expect.test(text) : true
      if (label === 'Hide my photo') res.ok = !(await page.locator('img[src*="sangeet"], img[src*="wedding"]').count()) && (await page.locator('img[src*="flatlay"]').count()) > 0
      if (label === 'Show me less') res.ok = !(await page.getByRole('button', { name: 'See the look' }).count())
      res.evidence = expect ? text.match(expect)?.[0] ?? null : null
    } catch (e) { res.ok = false; res.err = e.message.split('\n')[0] }
    await page.screenshot({ path: `${dir}/edge-${label.replace(/\W+/g, '-').toLowerCase()}.png` })
    R.edges[label] = res
    await ctx.close()
  }
}

// Icons never show raw ligature text, even on a slow font: hold the woff2 for 2 s and look.
{
  const bad = []
  const { ctx, page } = await newPage(360, 800, bad)
  await page.route(/symbols.*\.woff2/, async (r) => { await new Promise((s) => setTimeout(s, 2000)); await r.continue() })
  await page.goto(base + '#/app/consent', { waitUntil: 'commit' })
  await page.waitForSelector('main .icon', { timeout: 5000 })
  const before = await page.evaluate(() => ({ ready: document.documentElement.classList.contains('icons-ready'), color: getComputedStyle(document.querySelector('main .icon')).color }))
  await page.screenshot({ path: `${out}/icons-slow-font-before.png` })
  await page.waitForFunction(() => document.documentElement.classList.contains('icons-ready'), null, { timeout: 8000 }).catch(() => {})
  await settle(page, 300)
  const after = await page.evaluate(() => document.documentElement.classList.contains('icons-ready'))
  await page.screenshot({ path: `${out}/icons-slow-font-after.png` })
  results.iconsSlowFont = { before, readyAfter: after, network: bad }
  await ctx.close()
}

await browser.close()
writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 2))

// Console summary
for (const [size, R] of Object.entries(results.sizes)) {
  console.log(`\n== ${size}`)
  for (const [id, a] of Object.entries(R.routes)) {
    const issues = [
      a.small.length && `small:${a.small.join('; ')}`, a.close.length && `close:${a.close.join('; ')}`,
      a.unnamed.length && `unnamed:${a.unnamed.length}`, a.noAlt.length && `noAlt:${a.noAlt}`, a.brokenImg.length && `broken:${a.brokenImg}`,
      a.ligature.length && `ligature:${a.ligature}`, !a.iconsReady && 'icons-not-ready', a.overflowX && 'overflowX', a.scarce && `scarce:${a.scarce}`,
      a.lock && (a.lock.price || a.lock.family.length) && `lock-leak:${a.lock.price ? '₹ ' : ''}${a.lock.family}`,
      a.lock?.hasCard && `headline:${a.lock.headlineWords}w/${a.lock.headlineLines}l primary@${a.lock.primaryCenterPct}%`,
      a.network.length && `net:${a.network.join(' | ')}`,
    ].filter(Boolean)
    console.log(`${id.padEnd(5)} ${issues.length ? issues.join('  ') : 'ok'}`)
  }
  for (const [k, a] of Object.entries(R.lockLive ?? {})) console.log(`${k} (in walk) price:${a.lock.price} family:${a.lock.family} headline:"${a.lock.headline}" ${a.lock.headlineWords}w/${a.lock.headlineLines}l primary@${a.lock.primaryCenterPct}% styledBy:${a.lock.styledBy} small:${a.small.length} close:${a.close.length}`)
  console.log('text200', JSON.stringify(R.text200))
  console.log('walk', R.walk.map((s) => `${s.ok ? '✓' : '✗'} ${s.step}${s.err ? ` (${s.err})` : ''}`).join('\n     '))
  if (R.walk.network?.length) console.log('walk net', R.walk.network)
  console.log('edges', Object.entries(R.edges).map(([k, v]) => `${v.ok ? '✓' : '✗'} ${k}${v.err ? ` (${v.err})` : ''}${v.network.length ? ` net:${v.network}` : ''}`).join(' | '))
}
console.log('\nicons slow font', JSON.stringify(results.iconsSlowFont))
console.log(`\n${out}/results.json`)

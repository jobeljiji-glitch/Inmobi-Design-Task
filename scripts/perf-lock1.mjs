// Lighthouse-style mobile check of /#/lock/1 without Lighthouse: Slow-4G-ish network (1.6 Mbps, 150 ms RTT) + 4× CPU,
// 412×915 @ 2.625×. Reports FCP, LCP, CLS and each request (size, finish time). Run against a production build:
//   npx vite preview --port 4173   then   PORT=4173 node scripts/perf-lock1.mjs
import { chromium } from '@playwright/test'
const port = process.env.PORT ?? '4173'
const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625 })).newPage()
const cdp = await page.context().newCDPSession(page)
await cdp.send('Network.enable')
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 })
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
await page.addInitScript(() => {
  window.__lcp = 0; window.__cls = 0
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true })
})
const t0 = Date.now()
const done = []
page.on('requestfinished', async (r) => {
  const s = await r.sizes()
  done.push(`${r.url().split('/').pop().slice(0, 36)} ${Math.round(s.responseBodySize / 1024)}kB @${Date.now() - t0}ms`)
})
await page.goto(`http://localhost:${port}/Inmobi-Design-Task/#/lock/1`, { waitUntil: 'load', timeout: 120000 })
await page.waitForLoadState('networkidle', { timeout: 120000 })
await page.waitForTimeout(1000)
const m = await page.evaluate(() => ({ fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, lcp: window.__lcp, cls: window.__cls }))
console.log(`FCP ${Math.round(m.fcp)} ms · LCP ${Math.round(m.lcp)} ms · CLS ${m.cls.toFixed(4)}`)
console.log(done.join('\n'))
await browser.close()

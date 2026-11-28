// Print /#/case to public/docs/glance-ai-stylist-case-study.pdf (A4, print stylesheet in src/index.css).
// Usage: PORT=5175 node scripts/case-pdf.mjs   (dev server running). Prints the page count; target 2–4.
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'

const port = process.env.PORT ?? '5173'
const out = 'public/docs/glance-ai-stylist-case-study.pdf'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } })
await page.goto(`http://localhost:${port}/Inmobi-Design-Task/#/case`, { waitUntil: 'networkidle' })
// Load every lazy image before printing.
await page.evaluate(async () => {
  document.querySelectorAll('img[loading=lazy]').forEach((i) => i.setAttribute('loading', 'eager'))
  await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))))
  await document.fonts.ready
})
await page.emulateMedia({ media: 'print' })
await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, scale: 0.76 })
await browser.close()
const pages = (readFileSync(out, 'latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
console.log(`${out}: ${pages} pages`)

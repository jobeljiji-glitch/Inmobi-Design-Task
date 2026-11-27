// Download a Material Symbols Rounded woff2 that holds only the icons in src/ds/iconNames.ts.
// Uses the Google Fonts `icon_names` parameter once at author time; the result is committed and
// self-hosted, so the deployed site makes no request to Google.
// Usage: node scripts/subset-icons.mjs
import { readFileSync, writeFileSync} from 'node:fs'

const src = readFileSync('src/ds/iconNames.ts', 'utf8')
const names = [...src.matchAll(/'([a-z0-9_]+)'/g)].map((m) => m[1]).sort()
const axes = 'opsz,wght,FILL,GRAD@24,400,0..1,0' // matches Icon.tsx: only FILL varies
const cssUrl = `https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:${axes}&icon_names=${names.join(',')}&display=block`
const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
const css = await (await fetch(cssUrl, { headers: { 'User-Agent': ua } })).text()
const woff = css.match(/url\((https:[^)]+)\)\s*format\('woff2'\)/)?.[1]
if (!woff) throw new Error(`No woff2 in response:\n${css}`)
const buf = Buffer.from(await (await fetch(woff)).arrayBuffer())
const out = 'src/assets/fonts/material-symbols-rounded-subset.woff2'
writeFileSync(out, buf)
const full = 5438332 // material-symbols@0.49 rounded.woff2, the font this replaced
console.log(`${names.length} icons → ${out}: ${buf.length} bytes (full font ${full} bytes)`)

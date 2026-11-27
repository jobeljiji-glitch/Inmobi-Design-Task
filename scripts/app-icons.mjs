// Home-screen icons for the web manifest: a neutral hanger glyph on the primary token colour.
// No Glance artwork (AGENTS.md: no third-party brand assets). Usage: node scripts/app-icons.mjs
import sharp from 'sharp'
const primary = '#6B4E16', onPrimary = '#F9DDB0' // --md-primary / --md-primary-container (docs/tokens.css)
// Simple coat-hanger path on a 24-unit grid, centred in the maskable safe zone (inner 60 %).
const svg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <rect width="100" height="100" fill="${primary}"/>
  <g fill="none" stroke="${onPrimary}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M44 38a6 6 0 1 1 9 5.2c-2 1.2-3 2.4-3 4.8v2"/>
    <path d="M50 50 L27 64 a3 3 0 0 0 1.6 5.5 h42.8 a3 3 0 0 0 1.6-5.5 Z"/>
  </g>
</svg>`
for (const s of [192, 512]) await sharp(Buffer.from(svg(s))).png().toFile(`public/icons/icon-${s}.png`)
console.log('public/icons/icon-192.png, icon-512.png')

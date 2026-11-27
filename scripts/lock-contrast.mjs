// Worst-case contrast of white text over the top band of a lock image, under a top scrim.
// Usage: node scripts/lock-contrast.mjs <img> <w> <h> <bandTop> <bandBottom> "<stops>"
// stops = "a0@0,a1@0.22,0@0.34" : black alpha at fractions of the screen height (linear in between).
import sharp from 'sharp'
const [img, W, H, top, bot, stopsArg = '0@0'] = process.argv.slice(2)
const w = +W, h = +H
const stops = stopsArg.split(',').map((s) => s.split('@').map(Number))
const alphaAt = (y) => {
  const f = y / h
  for (let i = 0; i < stops.length - 1; i++) {
    const [a0, f0] = stops[i], [a1, f1] = stops[i + 1]
    if (f >= f0 && f <= f1) return a0 + ((a1 - a0) * (f - f0)) / (f1 - f0 || 1)
  }
  return f < stops[0][1] ? stops[0][0] : stops.at(-1)[0]
}
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const { data, info } = await sharp(img).resize(w, h, { fit: 'cover', position: 'bottom' }).raw().toBuffer({ resolveWithObject: true })
let worst = 99, at = null
for (let y = +top; y < +bot; y++) {
  const a = alphaAt(y)
  for (let x = 0; x < w; x++) {
    const i = (y * w + x) * info.channels
    const [r, g, b] = [0, 1, 2].map((k) => (data[i + k] / 255) * (1 - a))
    const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
    const cr = 1.05 / (L + 0.05)
    if (cr < worst) { worst = cr; at = [x, y, data[i], data[i + 1], data[i + 2], a.toFixed(2)] }
  }
}
console.log(`${img.split('/').pop()} ${w}x${h} rows ${top}-${bot}: worst white contrast ${worst.toFixed(2)}:1 at`, at)

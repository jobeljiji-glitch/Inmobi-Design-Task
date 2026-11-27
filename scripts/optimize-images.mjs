// Converts every PNG/JPG in public/img/** to WebP at 1080w and 540w (quality 82).
// Run: node scripts/optimize-images.mjs
import sharp from "sharp";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("public/img");
async function walk(dir) {
  for (const name of await readdir(dir)) {
    const p = path.join(dir, name);
    if ((await stat(p)).isDirectory()) { await walk(p); continue; }
    if (!/\.(png|jpe?g)$/i.test(name)) continue;
    const base = p.replace(/\.(png|jpe?g)$/i, "");
    for (const w of [1080, 540]) {
      const out = w === 1080 ? `${base}.webp` : `${base}-540.webp`;
      await sharp(p).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
      console.log("✓", path.relative(root, out));
    }
  }
}
await walk(root);

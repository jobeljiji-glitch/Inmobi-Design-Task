// Sources live in assets-src/img/** (committed, never deployed). This writes WebP to public/img/** (mirrored),
// at 1080w (<name>.webp) and 540w (<name>-540.webp), quality 82, never enlarged.
// 01/02 anchors are reference only and are skipped. 10 (the "Not me" regenerated preview) is a re-crop of 03.
// Outputs newer than their source are skipped; pass --force to redo everything.
// Run: node scripts/optimize-images.mjs [--force]
import sharp from "sharp";
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";

const SRC = path.resolve("assets-src/img");
const OUT = path.resolve("public/img");
const force = process.argv.includes("--force");
const SKIP = /^0[12]-/;

/** 10-regenerated-j1: a slightly tighter, shifted framing of 03, same aspect (0.558). Keep in sync with
 *  RECROP in src/screens/shared/images.ts (fractions of the 03 frame). */
export const RECROP = { left: 0.06, top: 0.05, width: 0.92, height: 0.92 };

const mtime = async (p) => (await stat(p).catch(() => null))?.mtimeMs ?? 0;

async function emit(srcPath, input, outBase) {
  await mkdir(path.dirname(outBase), { recursive: true });
  const srcTime = await mtime(srcPath);
  for (const w of [1080, 540]) {
    const out = w === 1080 ? `${outBase}.webp` : `${outBase}-540.webp`;
    if (!force && (await mtime(out)) > srcTime) continue;
    await input().resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
    console.log("✓", path.relative(OUT, out));
  }
}

async function walk(dir) {
  for (const name of await readdir(dir)) {
    const p = path.join(dir, name);
    if ((await stat(p)).isDirectory()) { await walk(p); continue; }
    if (!/\.(png|jpe?g)$/i.test(name) || SKIP.test(name)) continue;
    const outBase = path.join(OUT, path.relative(SRC, p)).replace(/\.(png|jpe?g)$/i, "");
    await emit(p, () => sharp(p), outBase);

    if (name === "03-sangeet-j1.png") {
      const { width, height } = await sharp(p).metadata();
      const box = {
        left: Math.round(width * RECROP.left), top: Math.round(height * RECROP.top),
        width: Math.round(width * RECROP.width), height: Math.round(height * RECROP.height),
      };
      await emit(p, () => sharp(p).extract(box), path.join(OUT, "sanjay", "10-regenerated-j1"));
    }
  }
}
await walk(SRC);

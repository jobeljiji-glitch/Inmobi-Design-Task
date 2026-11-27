// Screenshot a route at 360×800, 3× scale.
// Usage: node scripts/shot.mjs <route> <name> [width] [height]
// e.g.   node scripts/shot.mjs lock/1 03-lock1
import { chromium } from "@playwright/test";
const [route = "", name = "shot", w = "360", h = "800"] = process.argv.slice(2);
const url = `http://localhost:5173/Inmobi-Design-Task/#/${route}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 3 });
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
await page.screenshot({ path: `shots/${name}.png` });
await browser.close();
console.log(`shots/${name}.png  ←  ${url}`);

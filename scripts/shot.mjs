// Screenshot a route at 360×800, 3× scale.
// Usage: node scripts/shot.mjs <route> <name> [width] [height] [--full] [--text200]
// e.g.   node scripts/shot.mjs lock/1 03-lock1
//   --full     capture the whole scrolling page
//   --text200  set the root font size to 200 % (Android "largest font" / browser text zoom check)
import { chromium } from "@playwright/test";
const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const [route = "", name = "shot", w = "360", h = "800"] = args.filter((a) => !a.startsWith("--"));
const port = process.env.PORT ?? "5173";
const url = `http://localhost:${port}/Inmobi-Design-Task/#/${route}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 3 });
await page.goto(url, { waitUntil: "networkidle" });
if (flags.has("--text200")) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
await page.waitForTimeout(400);
await page.screenshot({ path: `shots/${name}.png`, fullPage: flags.has("--full") });
await browser.close();
console.log(`shots/${name}.png  ←  ${url}`);

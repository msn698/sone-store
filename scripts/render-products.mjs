// Renders every product × colourway × angle from the dev-only /studio page into
// renders-raw/<slug>/<colourway>-<angle>.png (transparent background).
// Needs `npm run dev` on port 3210 and Google Chrome installed.
//   node scripts/render-products.mjs            all products
//   node scripts/render-products.mjs h40 e12    just these slugs
import { mkdir } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import { PRODUCTS } from "../lib/catalog/products.ts";

const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const BASE = process.env.STUDIO_URL ?? "http://localhost:3210";
const only = process.argv.slice(2);

const jobs = PRODUCTS.filter((p) => p.kind !== "gift" && (!only.length || only.includes(p.slug))).flatMap((p) =>
  p.colourways.flatMap((c) => ["a", "b"].map((angle) => ({ slug: p.slug, kind: p.kind, cw: c.id, angle }))),
);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--use-angle=metal"],
  defaultViewport: { width: 960, height: 1200, deviceScaleFactor: 1 },
});

try {
  const page = await browser.newPage();
  for (const j of jobs) {
    const url = `${BASE}/studio/?kind=${j.kind}&cw=${j.cw}&angle=${j.angle}&bg=none`;
    await page.goto(url, { waitUntil: "networkidle0", timeout: 120_000 });
    await page.waitForFunction(() => window.__studioReady === true, { timeout: 60_000 });
    await mkdir(`renders-raw/${j.slug}`, { recursive: true });
    const frame = await page.$("#studio-frame");
    await frame.screenshot({ path: `renders-raw/${j.slug}/${j.cw}-${j.angle}.png`, omitBackground: true });
    console.log(`✓ ${j.slug} ${j.cw} ${j.angle}`);
  }
} finally {
  await browser.close();
}

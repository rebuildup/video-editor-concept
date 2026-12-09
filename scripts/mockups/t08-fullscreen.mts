import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

// T08 full-screen evidence probe: captures every current surface at
// fixed viewports for the v0.3.0 freeze proof. Case names mirror
// docs/verification/2026-12-04-v030-baseline/manifest.json so the
// before/after pairs line up one-to-one; adopted-IA additions are
// prefixed `adopted-`.
//
// PNG frames go to the scratch dir passed as argv[3]; the capture
// manifest is written to the verification dir passed as argv[4].
// See scripts/mockups/t08-fullscreen.sh.
//
// Usage: bun scripts/mockups/t08-fullscreen.mts <base-url> <png-dir> <out-dir>

const [base, pngDir, outDir] = process.argv.slice(2);
if (!base || !pngDir || !outDir) {
  console.error("usage: bun t08-fullscreen.mts <base-url> <png-dir> <out-dir>");
  process.exit(1);
}

type Shot = { name: string; path: string; viewport?: { width: number; height: number }; fullPage?: boolean };
const CASES: Shot[] = [
  /* ---- baseline parity set (same fixture paths as T01 manifest) ---- */
  { name: "composite-1600", path: "/app.html?stage=composite" },
  { name: "composite-expanded-1600", path: "/app.html?stage=composite&tlopen=1" },
  { name: "composite-project-interview-1600", path: "/app.html?stage=composite&pitem=interview_a.mov" },
  { name: "composite-unit-frames-1600", path: "/app.html?stage=composite&unit=frames" },
  { name: "composite-unit-count-1600", path: "/app.html?stage=composite&unit=count" },
  { name: "composite-unit-feet-1600", path: "/app.html?stage=composite&unit=feet" },
  { name: "composite-1280", path: "/app.html?stage=composite", viewport: { width: 1280, height: 720 } },
  { name: "composite-wide-1920", path: "/app.html?stage=composite", viewport: { width: 1920, height: 1080 } },
  { name: "animate-1600", path: "/app.html?stage=animate" },
  { name: "finish-1600", path: "/app.html?stage=finish" },
  { name: "review-1600", path: "/app.html?stage=review" },
  { name: "catalog-1600", path: "/system.html" },
  { name: "index", path: "/index.html", fullPage: true },
  { name: "system", path: "/system.html" },
  { name: "system-full", path: "/system.html", fullPage: true },
  { name: "app-composite", path: "/app.html?stage=composite" },
  { name: "app-animate", path: "/app.html?stage=animate" },
  { name: "app-finish", path: "/app.html?stage=finish" },
  { name: "app-review", path: "/app.html?stage=review" },
  /* ---- adopted-IA additions (v0.3.0 surfaces) ---- */
  { name: "adopted-canvas-composite", path: "/app.html?variant=canvas" },
  { name: "adopted-dockwin-composite", path: "/app.html?variant=dockwin" },
  { name: "adopted-pinfo-disclosure", path: "/app.html?variant=current&pinfo=1" },
  { name: "adopted-optional-all", path: "/app.html?variant=current&tlxfer=1&tliod=1&tlops=1" },
  /* variant=current is the default, so ?variant=current URLs render
     identically to the unqualified baseline-parity paths — adopted
     additions must exercise surfaces the parity set cannot reach.
     canvas/dockwin finish carry the R08 scope-layout contract in the
     two topology shells. */
  { name: "adopted-canvas-finish", path: "/app.html?variant=canvas&stage=finish" },
  { name: "adopted-dockwin-finish", path: "/app.html?variant=dockwin&stage=finish" },
];

const browser = await chromium.launch({ channel: "chrome" });
const captured: { name: string; path: string; viewport: { width: number; height: number }; fullPage: boolean }[] = [];

for (const c of CASES) {
  const viewport = c.viewport ?? { width: 1600, height: 900 };
  const page = await browser.newPage({ viewport });
  page.setDefaultNavigationTimeout(120000);
  await page.goto(`${base}${c.path}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: join(pngDir, `${c.name}.png`),
    fullPage: !!c.fullPage,
    /* system.html is a heavy catalog page; under load the default
       30s screenshot budget is not enough */
    timeout: 120000,
  });
  captured.push({ name: c.name, path: c.path, viewport, fullPage: !!c.fullPage });
  await page.close();
}
await browser.close();

writeFileSync(join(outDir, "t08-capture-manifest.json"), JSON.stringify({
  schema: "v030-t08-capture/1",
  browser: "Chrome channel via playwright",
  deviceScaleFactor: 1,
  imageEncoding: "lossless WebP via cwebp (see t08-fullscreen.sh)",
  baselineManifest: "docs/verification/2026-12-04-v030-baseline/manifest.json",
  cases: captured,
}, null, 2) + "\n");
console.log(`captured ${captured.length} surfaces`);

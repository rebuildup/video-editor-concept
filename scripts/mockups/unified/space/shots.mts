// Captures unified-production.html (?scene=edit|mix|vars) for the space-efficiency
// layouts (?layout=current|space|alt|focus) at FHD 1920x1080 — the smallest viewport the
// mockup's responsive contract targets — into shots/. The focus layout also gets an
// expanded-monitor shot (unified-edit-focus-open.webp) proving the on-demand state.
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/space/shots.mts

import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const ROOT = new URL("../../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-13-unified-production-space/shots`;
mkdirSync(OUT, { recursive: true });
const SCENES = ["edit", "mix", "vars"];
const LAYOUTS = ["current", "space", "alt", "focus"];
const browser = await chromium.launch({ channel: "chrome" });
for (const layout of LAYOUTS) {
  for (const scene of SCENES) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    const errs: string[] = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    await page.goto(`${BASE}/unified-production.html?scene=${scene}&layout=${layout}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    const file = `unified-${scene}-${layout}.webp`;
    await page.screenshot({ path: `${OUT}/${file}`, type: "webp", quality: 90 });
    console.log(`${scene}/${layout}: jsErrors=${errs.length}${errs.length ? " " + errs.join(" | ") : ""}`);
    if (layout === "focus" && scene === "edit") {
      await page.locator(".pvx").click();
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${OUT}/unified-edit-focus-open.webp`, type: "webp", quality: 90 });
      console.log("edit/focus-open: captured");
    }
    await page.close();
  }
}
await browser.close();

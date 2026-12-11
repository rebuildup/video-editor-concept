// Captures unified-ops.html context-tab overflow affordance at 4K/1080p into d06/ (manifest-taboverflow.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/params/tabmoreCapture.mts

import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
const CASES = [{ w:3840,h:2160,tag:"4k" }, { w:1920,h:1080,tag:"1080p" }];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html tab overflow", cases: [] };
for (const vp of CASES) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto("http://localhost:8473/unified-ops.html", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const b = document.querySelector('[data-fx="tabmore"]') as HTMLElement;
    const t = document.querySelector('.tabs') as HTMLElement;
    return { moreVisible: !b.hidden, scrollW: t.scrollWidth, clientW: t.clientWidth };
  });
  const file = `ops-taboverflow-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ viewport: `${vp.w}x${vp.h}`, file, ...m });
  console.log(`${vp.tag}: more=${m.moreVisible} scrollW=${m.scrollW} clientW=${m.clientW}`);
  await page.close();
}
writeFileSync(`${OUT}/manifest-taboverflow.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

// Captures unified-ops.html?only= single-context states at 4K/1080p into d06/ (manifest-onlyseq.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/params/onlySeqCapture.mts

import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
const CASES = [{ q: "?only=seq", tag: "onlyseq" }, { q: "?only=seq&beat=1", tag: "onlyseq-beat" }];
const VPS = [{w:3840,h:2160,tag:"4k"},{w:1920,h:1080,tag:"1080p"}];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html?only=", cases: [] };
for (const c of CASES) for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto(`http://localhost:8473/unified-ops.html${c.q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
    return {
      overflow: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1,
      panes: [...document.querySelectorAll('.pane, .side, .float-win')].filter(vis).length,
      tabs: [...document.querySelectorAll('.tab')].filter(vis).length,
    };
  });
  const file = `ops-${c.tag}-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ query: c.q, viewport: `${vp.w}x${vp.h}`, file, ...m });
  console.log(`${c.tag}/${vp.tag}: overflow=${m.overflow} visibleAreas=${m.panes} tabs=${m.tabs}`);
  await page.close();
}
writeFileSync(`${OUT}/manifest-onlyseq.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

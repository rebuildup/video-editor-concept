// Captures unified-ops.html?panes=o11 multi-projection density states at 4K/1080p into d06/ (manifest-o11.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/params/o11Capture.mts

import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
const CASES = [
  { q: "?panes=o11", tag: "o11" },
  { q: "?panes=o11&sel=text2&mode=en&trim=4&beat=1", tag: "o11-all" },
];
const VPS = [{w:3840,h:2160,tag:"4k"},{w:1920,h:1080,tag:"1080p"}];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html?panes=o11", cases: [] };
for (const c of CASES) for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  const errs: string[] = [];
  page.on("pageerror", e => errs.push(String(e)));
  await page.goto(`http://localhost:8473/unified-ops.html${c.q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
    const q = (s: string) => [...document.querySelectorAll(s)].filter(vis);
    return {
      overflow: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1,
      o11Visible: vis(document.querySelector('.o11')),
      viewers: q('.o11-view').length, cells: q('.o11-cell').length,
      selBoxes: q('[data-selbox].sel, [data-selbox].sel').length,
      beatOn: (document.querySelectorAll('.beatgrid.on')).length,
      selname: [...document.querySelectorAll('[data-fx="selname"]')].map(e=>e.textContent),
    };
  });
  const file = `ops-${c.tag}-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ query: c.q, viewport: `${vp.w}x${vp.h}`, file, errors: errs, ...m });
  console.log(`${c.tag}/${vp.tag}: overflow=${m.overflow} o11=${m.o11Visible} viewers=${m.viewers} cells=${m.cells} beat=${m.beatOn} errs=${errs.length}`);
  await page.close();
}
writeFileSync(`${OUT}/manifest-o11.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

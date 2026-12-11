// Captures unified-ops.html?sel= selection states at 4K/1080p into d06/ (manifest-sel.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/params/selCapture.mts

import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
const CASES = [
  { q: "", tag: "sel-rig" },
  { q: "?sel=text2", tag: "sel-text2" },
  { q: "?sel=text2&mode=en", tag: "sel-text2-en" },
];
const VPS = [{w:3840,h:2160,tag:"4k"},{w:1920,h:1080,tag:"1080p"}];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html?sel=", cases: [] };
for (const c of CASES) for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto(`http://localhost:8473/unified-ops.html${c.q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
    const selBoxes = [...document.querySelectorAll('[data-selbox]')].filter(e => e.classList.contains('sel')).map(e => e.dataset.selbox);
    const selRows = [...document.querySelectorAll('[data-sellrow]')].filter(e => e.classList.contains('sel')).map(e => e.dataset.sellrow);
    const inspHead = document.querySelector('.side .p-head')?.textContent;
    return {
      overflow: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1,
      selBoxes, selRows, inspHead,
      selstate: [...document.querySelectorAll('[data-fx="selstate"]')].map(e => e.textContent),
      selname: [...document.querySelectorAll('[data-fx="selname"]')].map(e => e.textContent),
    };
  });
  const file = `ops-${c.tag}-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ query: c.q || "(default)", viewport: `${vp.w}x${vp.h}`, file, ...m });
  console.log(`${c.tag}/${vp.tag}: overflow=${m.overflow} boxes=${JSON.stringify(m.selBoxes)} rows=${JSON.stringify(m.selRows)} insp="${m.inspHead}"`);
  await page.close();
}
writeFileSync(`${OUT}/manifest-sel.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

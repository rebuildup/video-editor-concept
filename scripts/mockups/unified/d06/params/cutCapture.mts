// Captures unified-ops.html?cut= cutdown deliverable states at 4K/1080p into d06/ (manifest-cut.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/params/cutCapture.mts

import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
const CASES = [{ q: "?cut=916", tag: "cut916" }, { q: "?cut=916&mode=en", tag: "cut916-en" }];
const VPS = [{w:3840,h:2160,tag:"4k"},{w:1920,h:1080,tag:"1080p"}];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html?cut=", cases: [] };
for (const c of CASES) for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  const errs: string[] = [];
  page.on("pageerror", e => errs.push(String(e)));
  await page.goto(`http://localhost:8473/unified-ops.html${c.q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
    const vr = document.querySelector('.pane-seq .viewer')?.getBoundingClientRect();
    return {
      overflow: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1,
      viewerAspect: vr ? +(vr.width / vr.height).toFixed(3) : null,
      viewerBox: vr ? {w: Math.round(vr.width), h: Math.round(vr.height)} : null,
      panes: [...document.querySelectorAll('.pane, .side, .float-win')].filter(vis).length,
      activeTab: [...document.querySelectorAll('.tab.on')].map(e=>e.textContent),
      selNodes: [...document.querySelectorAll('.tnode.sel')].map(e=>e.textContent.trim().slice(0,20)),
      tc: [...document.querySelectorAll('[data-fx="tc"]')].map(e=>e.textContent),
      frame: [...document.querySelectorAll('[data-fx="frame"]')].map(e=>e.textContent),
      projname: [...document.querySelectorAll('[data-fx="projname"]')].map(e=>e.textContent),
      panestat: [...document.querySelectorAll('[data-fx="panestat"]')].map(e=>e.textContent),
    };
  });
  const file = `ops-${c.tag}-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ query: c.q, viewport: `${vp.w}x${vp.h}`, file, errors: errs, ...m });
  console.log(`${c.tag}/${vp.tag}: overflow=${m.overflow} aspect=${m.viewerAspect} panes=${m.panes} tab=${JSON.stringify(m.activeTab)} node=${JSON.stringify(m.selNodes)} tc=${JSON.stringify(m.tc)} frame=${JSON.stringify(m.frame)}`);
  await page.close();
}
writeFileSync(`${OUT}/manifest-cut.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

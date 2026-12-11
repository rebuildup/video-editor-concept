// Captures unified-ops.html?trim= nest-trim states at 4K/1080p into d06/ (manifest-trim.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/params/trimCapture.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
const CASES = [{ q: "?trim=4", tag: "trim4" }, { q: "?trim=4&mode=en", tag: "trim4-en" }];
const VPS = [{w:3840,h:2160,tag:"4k"},{w:1920,h:1080,tag:"1080p"}];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html?trim=", cases: [] };
for (const c of CASES) for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto(`${BASE}/unified-ops.html${c.q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const sw = document.documentElement.scrollWidth, sh = document.documentElement.scrollHeight;
    return {
      overflow: sw > innerWidth + 1 || sh > innerHeight + 1,
      clocal: [...document.querySelectorAll('[data-fx="clocal"]')].map(e => e.textContent),
      trimtag: [...document.querySelectorAll('[data-fx="trimtag"]')].map(e => e.textContent),
      frame: [...document.querySelectorAll('[data-fx="frame"]')].map(e => e.textContent),
    };
  });
  const file = `ops-${c.tag}-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ query: c.q, viewport: `${vp.w}x${vp.h}`, file, ...m });
  console.log(`${c.tag}/${vp.tag}: overflow=${m.overflow} clocal=${JSON.stringify(m.clocal)} tag=${JSON.stringify(m.trimtag)} frame=${JSON.stringify(m.frame)}`);
  await page.close();
}
writeFileSync(`${OUT}/manifest-trim.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

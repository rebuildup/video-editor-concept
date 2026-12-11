// Captures unified-ops.html?beat= beat/bar grid states at 4K/1080p into d06/ (manifest-beat.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/params/beatCapture.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
const CASES = [{ q: "?beat=1", tag: "beat" }, { q: "?beat=1&trim=4&mode=en", tag: "beat-trim4-en" }];
const VPS = [{w:3840,h:2160,tag:"4k"},{w:1920,h:1080,tag:"1080p"}];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html?beat=", cases: [] };
for (const c of CASES) for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto(`${BASE}/unified-ops.html${c.q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const bg = document.querySelector('.beatgrid') as HTMLElement;
    return {
      overflow: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1,
      beatOn: bg?.classList.contains('on') ?? false,
      beatPct: bg?.style.getPropertyValue('--beat-pct'),
      barPct: bg?.style.getPropertyValue('--bar-pct'),
      noteOn: (document.querySelector('.beatnote') as HTMLElement)?.classList.contains('on') ?? false,
    };
  });
  const file = `ops-${c.tag}-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ query: c.q, viewport: `${vp.w}x${vp.h}`, file, ...m });
  console.log(`${c.tag}/${vp.tag}: overflow=${m.overflow} beat=${m.beatOn} beatPct=${m.beatPct} barPct=${m.barPct} note=${m.noteOn}`);
  await page.close();
}
writeFileSync(`${OUT}/manifest-beat.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

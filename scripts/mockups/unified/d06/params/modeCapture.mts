// Captures unified-ops.html?mode= variable-mode states at 4K/1080p into d06/ (manifest-mode.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/params/modeCapture.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
const CASES = [
  { q: "?mode=en", tag: "mode-en" },
  { q: "?mode=en&view=vars", tag: "mode-en-vars" },
];
const VPS = [{w:3840,h:2160,tag:"4k"},{w:1920,h:1080,tag:"1080p"}];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html?mode=", cases: [] };
for (const c of CASES) for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto(`${BASE}/unified-ops.html${c.q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
    const q = (s: string) => [...document.querySelectorAll(s)].filter(vis);
    return {
      sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight,
      i18n: [...document.querySelectorAll('[data-i18n]')].map(e => e.textContent),
      modeOn: [...document.querySelectorAll('.mode-switch span.on')].map(e => e.textContent),
      view: (document.querySelector('.side') as HTMLElement)?.dataset.view ?? 'insp',
    };
  });
  const overflow = m.sw > m.iw + 1 || m.sh > m.ih + 1;
  const file = `ops-${c.tag}-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ query: c.q, viewport: `${vp.w}x${vp.h}`, file, overflow, ...m });
  console.log(`${c.tag}/${vp.tag}: overflow=${overflow} i18n=${JSON.stringify(m.i18n)} modeOn=${JSON.stringify(m.modeOn)} view=${m.view}`);
  await page.close();
}
writeFileSync(`${OUT}/manifest-mode.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

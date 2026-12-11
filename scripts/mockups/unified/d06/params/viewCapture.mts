// Captures unified-ops.html?view=vars|sig states at 4K/1080p into d06/ (manifest.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/params/viewCapture.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
mkdirSync(OUT, { recursive: true });
const CASES = [
  { view: "vars", tag: "vars" }, { view: "sig", tag: "sig" },
];
const VPS = [{w:3840,h:2160,tag:"4k"},{w:1920,h:1080,tag:"1080p"}];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html?view=", cases: [] };
for (const c of CASES) for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto(`${BASE}/unified-ops.html?view=${c.view}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
    const q = (s: string) => [...document.querySelectorAll(s)].filter(vis);
    return {
      sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight,
      visiblePanels: q(".side .panel, .side .route").map(e => (e as HTMLElement).className),
      props: q(".prop").length, snodes: q(".snode").length,
    };
  });
  const overflow = m.sw > m.iw + 1 || m.sh > m.ih + 1;
  const file = `ops-${c.tag}-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ view: c.view, viewport: `${vp.w}x${vp.h}`, file, overflow, ...m });
  console.log(`${c.view}/${vp.tag}: overflow=${overflow} panels=${JSON.stringify(m.visiblePanels)} props=${m.props} snodes=${m.snodes}`);
  await page.close();
}
writeFileSync(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

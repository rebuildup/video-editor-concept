// Captures unified-ops.html default workspace at 4K/1440p/1080p into d05/ (manifest.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/opsCapture.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d05`;
mkdirSync(OUT, { recursive: true });
const VPS = [{w:3840,h:2160,tag:"4k"},{w:2560,h:1440,tag:"1440p"},{w:1920,h:1080,tag:"1080p"}];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html", cases: [] };
for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto(`${BASE}/unified-ops.html`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
    const q = (s: string) => [...document.querySelectorAll(s)].filter(vis);
    const r = (s: string) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}; };
    return {
      sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight,
      tabs: q(".tab").length, panes: q(".pane").length, viewers: q(".viewer, .fw-viewer").length,
      explorerRows: q(".tnode").length, clips: q(".clip").length, props: q(".prop").length,
      detached: r(".float-win"), side: r(".side"), explorer: r(".explorer"),
    };
  });
  const overflow = m.sw > m.iw + 1 || m.sh > m.ih + 1;
  const file = `ops-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.cases.push({ viewport: `${vp.w}x${vp.h}`, file, overflow, ...m });
  console.log(`${vp.tag}: overflow=${overflow} tabs=${m.tabs} panes=${m.panes} viewers=${m.viewers} clips=${m.clips} detached=${JSON.stringify(m.detached)}`);
  await page.close();
}
writeFileSync(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

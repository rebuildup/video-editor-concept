// Captures unified.html workspace variants (ws=all|focus|split) at 4K/1440p/1080p into d03/ (manifest-ws.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/wsCapture.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../", import.meta.url).pathname;

const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d03`;
mkdirSync(OUT, { recursive: true });

const WSS = ["all", "focus", "split"];
const VPS = [
  { w: 3840, h: 2160, tag: "4k" },
  { w: 2560, h: 1440, tag: "1440p" },
  { w: 1920, h: 1080, tag: "1080p" },
];

const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), base: BASE, cases: [] };

for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  for (const ws of WSS) {
    await page.goto(`${BASE}/unified.html?ws=${ws}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
      const q = (s: string) => [...document.querySelectorAll(s)].filter(vis);
      return {
        sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight,
        iw: innerWidth, ih: innerHeight,
        // 可視情報の概算: 描画された主要 panel 数と clip/layer/prop 行数
        panels: q(".panel, .ctx, .vars-strip, .minitl, .layerstack").length,
        clips: q(".clip").length,
        props: q(".prop").length,
        lrows: q(".lrow").length,
        vboxes: q(".vbox").length,
        viewers: q(".viewer").length,
      };
    });
    const overflow = m.sw > m.iw + 1 || m.sh > m.ih + 1;
    const file = `ws-${ws}-${vp.tag}.png`;
    await page.screenshot({ path: `${OUT}/${file}` });
    manifest.cases.push({ ws, viewport: `${vp.w}x${vp.h}`, file, overflow, ...m });
    console.log(`${ws} @${vp.tag}: overflow=${overflow} panels=${m.panels} clips=${m.clips} props=${m.props} lrows=${m.lrows}`);
  }
  await page.close();
}
writeFileSync(`${OUT}/manifest-ws.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

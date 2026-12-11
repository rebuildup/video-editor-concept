// Captures unified-production.html (?scene=edit|mix|vars) at 4K and FHD into
// prod/ (manifest.json). Same fixture/store as unified-ops; verifies the three
// task compositions reflow honestly between 3840x2160 and 1920x1080.
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/prodCapture.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/prod`;
mkdirSync(OUT, { recursive: true });
const VPS = [{ w: 3840, h: 2160, tag: "4k" }, { w: 1920, h: 1080, tag: "fhd" }];
const SCENES = ["edit", "mix", "vars"];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-production.html", cases: [] };
for (const scene of SCENES) {
  for (const vp of VPS) {
    const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
    const errs: string[] = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    await page.goto(`${BASE}/unified-production.html?scene=${scene}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
      const q = (s: string) => [...document.querySelectorAll(s)].filter(vis);
      const r = (s: string) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
      return {
        sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight,
        clips: q(".clip").length, lanes: q(".uptl-lane").length, props: q(".prop").length,
        viewers: q(".upviewer").length, lrows: q(".lrow").length,
        audots: q(".audot").length, ckdots: q(".ckdot").length,
        rnodes: q(".rnode").length, chans: q(".chan").length,
        vrows: q(".vrow").length, binds: q(".bindrow").length,
        curvePath: !!document.querySelector(".curvebox .ckpath"),
        program: r(".area-program .upviewer"), comp: r(".area-compcol .upviewer"),
        insp: r(".area-insp"), tl: r(".uptl"), autolanes: r(".autolanes"),
        route: r(".rgraph"), dev: r(".area-dev"), varsEd: r(".area-vars"), outs: r(".area-outs"),
      };
    });
    const overflow = m.sw > m.iw + 1 || m.sh > m.ih + 1;
    const file = `prod-${scene}-${vp.tag}.png`;
    await page.screenshot({ path: `${OUT}/${file}` });
    manifest.cases.push({ scene, viewport: `${vp.w}x${vp.h}`, file, overflow, jsErrors: errs, ...m });
    console.log(`${scene}/${vp.tag}: overflow=${overflow} viewers=${m.viewers} clips=${m.clips} props=${m.props} audots=${m.audots} ckdots=${m.ckdots} errs=${errs.length}`);
    await page.close();
  }
}
writeFileSync(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();

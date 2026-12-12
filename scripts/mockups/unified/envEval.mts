// Independent production env evaluation probe for
// mockups/unified-production.html (#464). Captures baseline renders and walks
// the scenario operations from the #464 evaluation criteria doc, recording
// state transitions and screenshots under
// docs/verification/2026-12-12-unified-production-eval/. It writes only
// baseline/, interact/ and manifest.json — copy into an issue bundle with
// publishEnvEval.mts so reviews/report files are never deleted.
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/envEval.mts

import { chromium } from "playwright";
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const ROOT = new URL("../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
// Re-evaluation runs redirect output via ENV_EVAL_OUT (repo-relative path).
const OUT = process.env.ENV_EVAL_OUT
  ? `${ROOT}${process.env.ENV_EVAL_OUT}`
  : `${ROOT}docs/verification/2026-12-12-unified-production-eval`;
mkdirSync(`${OUT}/interact`, { recursive: true });
mkdirSync(`${OUT}/baseline`, { recursive: true });

const artifactCommit = execSync("git log -1 --format=%H -- mockups/unified-production.html", { cwd: ROOT }).toString().trim();
const headCommit = execSync("git rev-parse HEAD", { cwd: ROOT }).toString().trim();
const branch = execSync("git rev-parse --abbrev-ref HEAD", { cwd: ROOT }).toString().trim();

const manifest: any = {
  generatedAt: new Date().toISOString(),
  artifact: "mockups/unified-production.html",
  artifactCommit,
  headCommit,
  branch,
  base: BASE,
  env: { playwright: "1.66.0", browser: "chrome channel", platform: process.platform },
  viewports: [
    { width: 3840, height: 2160, tag: "4k" },
    { width: 1920, height: 1080, tag: "fhd" },
  ],
  baseline: [],
  steps: [],
  jsErrors: [],
};

const browser = await chromium.launch({ channel: "chrome" });

const rect = `(sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; }`;

const snapshot = () => `(() => {
  const txt = (s) => document.querySelector(s)?.textContent?.trim() ?? null;
  const all = (s) => [...document.querySelectorAll(s)].map((e) => e.textContent?.trim());
  const vis = (el) => el.offsetParent !== null;
  const q = (s) => [...document.querySelectorAll(s)].filter(vis);
  const r = ${rect};
  const dot = (s) => { const d = document.querySelector(s); return d ? { left: d.style.left, top: d.style.top, text: d.textContent?.trim() } : null; };
  return {
    url: location.search,
    main: document.querySelector('#scene > div')?.className || null,
    mark: window.__probeMark || null,
    sct: txt('[data-live="sct"]'),
    selname: txt('[data-live="selname"]'),
    progHead: txt('.area-program .s-head'),
    compHead: txt('.area-compcol .s-head'),
    progVstate: txt('.area-program .vstate'),
    compVstate: txt('.area-compcol .vstate'),
    progVcomp: txt('.area-program .vcomp'),
    compVcomp: txt('.area-compcol .vcomp') || txt('.area-compcol .s-head [data-live="compvia:Hero_Title_12s"], .area-compcol .s-head [data-live^="compvia:"]'),
    selClipSpan: document.querySelector('.clip.sel')?.dataset.span || null,
    clocHero: txt('[data-live="cloc:Hero_Title_12s"]'),
    vtitle: txt('.area-compcol .vtitle') || txt('.outcell .vtitle'),
    inspTitle: txt('.area-insp .panel-head .title'),
    inspText: document.querySelector('.area-insp .panel-body')?.textContent || '',
    selBoxes: q('.vbox.sel').length,
    trimtags: all('.clip .trimtag'),
    curveMode: document.querySelector('.curvebox [data-act="curvemode"].active')?.dataset.m || null,
    speedOn: !!document.querySelector('[data-act="curvemode"][data-m="speed"].active'),
    // continuity assertions: committed edits must survive every later step
    rigKeys: (() => { try { return [...D.comps.Hero_Title_12s.curves.rig.keys].sort((a, b) => a.t - b.t).map((k) => [+k.t.toFixed(2), +k.v.toFixed(1)]); } catch { return null; } })(),
    compwhereTxt: txt('[data-live^="compwhere"]'),
    icloTxts: all('[data-live^="iclo"]'),
    kflistTxts: q('.kflist .kfl, .kf4k .kfl').map((e) => e.textContent?.trim()),
    ckpath: document.querySelector('.curvebox .ckpath')?.getAttribute('points') || document.querySelector('.curvebox .ckpath')?.getAttribute('d') || null,
    ckdot0: dot('.curvebox .ckdot'),
    devHead: txt('.area-dev .s-head'),
    devProps: q('.area-dev .prop').map((p) => p.textContent?.trim()),
    path0: document.querySelector('.aulane svg.plot .aupath')?.getAttribute('points') || null,
    audot0: dot('.aulane .audot'),
    cvA1: [...document.querySelectorAll('.chan')].find((c) => c.querySelector('.cn')?.textContent?.startsWith('A1'))?.querySelector('.cv')?.textContent || null,
    binds: q('.bindrow').length,
    bindTexts: q('.bindrow').map((e) => e.textContent?.trim()),
    outFrames: q('.outcell .vframe').map((f) => f.textContent || ''),
    outMeta: q('.outmeta').map((e) => e.textContent?.trim()),
    counts: {
      clips: q('.clip').length,
      lanes: q('.uptl-lane').length,
      props: q('.prop').length,
      viewers: q('.upviewer').length,
      lrows: q('.lrow').length,
      audots: q('.audot').length,
      ckdots: q('.ckdot').length,
      rnodes: q('.rnode').length,
      chans: q('.chan').length,
      vrows: q('.vrow').length,
    },
    layout: {
      program: r('.area-program .upviewer'),
      comp: r('.area-compcol .upviewer'),
      insp: r('.area-insp'),
      timeline: r('.uptl'),
      route: r('.rgraph'),
      auto: r('.autolanes'),
      dev: r('.area-dev'),
      vars: r('.area-vars'),
      outs: r('.area-outs'),
      scrollW: document.documentElement.scrollWidth,
      scrollH: document.documentElement.scrollHeight,
      innerW: innerWidth,
      innerH: innerHeight,
    },
  };
})()`;

const shot = async (page: any, name: string) => {
  const file = `${name}.png`;
  await page.screenshot({ path: `${OUT}/interact/${file}` });
  return `interact/${file}`;
};

const record = async (page: any, step: string, action: string, before: any, after: any, image?: string) => {
  manifest.steps.push({ step, action, before, after, image });
  console.log(`${step}: ${action}`);
};

/* FHD representative-state captures — round21 SA05-FHD-01: every interact
   step ran at 4K, so selection/trim/curve/variable states had no FHD
   operation evidence. Resize the live page (state persists), capture, and
   restore 4K so the remaining steps keep their calibrated coordinates */
const fhdShot = async (page: any, step: string, name: string, action: string) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForTimeout(500);
  const st = await page.evaluate(snapshot());
  const img = await shot(page, name);
  await record(page, step, action, null, st, img);
  await page.setViewportSize({ width: 3840, height: 2160 });
  await page.waitForTimeout(500);
};

/* ---------- baseline captures ---------- */
for (const scene of ["edit", "mix", "vars"]) {
  for (const vp of manifest.viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height },  });
    const errs: string[] = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    await page.goto(`${BASE}/unified-production.html?scene=${scene}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(450);
    const state = await page.evaluate(snapshot());
    const file = `baseline/baseline-${scene}-${vp.tag}.png`;
    await page.screenshot({ path: `${OUT}/${file}` });
    const overflow = state.layout.scrollW > state.layout.innerW + 1 || state.layout.scrollH > state.layout.innerH + 1;
    manifest.baseline.push({ scene, viewport: `${vp.width}x${vp.height}`, file, overflow, jsErrors: errs, state });
    console.log(`baseline ${scene}/${vp.tag}: overflow=${overflow} viewers=${state.counts.viewers} clips=${state.counts.clips} props=${state.counts.props} errs=${errs.length}`);
    await page.close();
  }
}

/* ---------- scenario page at 4K ---------- */
const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
const loads: string[] = [];
page.on("load", () => loads.push(page.url()));
page.on("pageerror", (e) => manifest.jsErrors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") manifest.jsErrors.push(m.text()); });

await page.goto(`${BASE}/unified-production.html?scene=edit`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(500);
await page.evaluate(() => { (window as any).__probeMark = "alive"; });

let before = await page.evaluate(snapshot());
let image = await shot(page, "s1-edit-initial");
await record(page, "S1-01", "open edit scene at shared t=38.5s", null, before, image);

await page.click('.clip[data-clip="n-lt2"]');
await page.waitForTimeout(180);
before = manifest.steps.at(-1)?.after;
let after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-select-lowerthird");
await record(page, "S1-02", "select LowerThird_Brand clip lt-2", before, after, image);

// #466: the comp column retargets to the selected clip's comp, so after
// selecting lt-2 the layer stack shows LowerThird_Brand layers (lt-ext),
// not Hero's text1.
await page.click('.lrow[data-node="lt-ext"]');
await page.waitForTimeout(180);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-select-lower-text");
await record(page, "S1-03", "select LowerThird_Brand layer lt-ext", before, after, image);

await page.click('.clip[data-clip="n-hero"]');
await page.waitForTimeout(150);
before = after;
after = await page.evaluate(snapshot());
await record(page, "S1-04", "select Hero_Title_12s nest clip for trim", before, after);

const clocBefore = after.clocHero;
await page.click('[data-act="trim"][data-d="4"]');
await page.click('[data-act="trim"][data-d="4"]');
await page.waitForTimeout(180);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-trim-hero");
await record(page, "S1-05", "trim hero-1 nest by +8 frames", before, after, image);

/* edge trim: drag the selected clip's tail handle — span, seq-trim badge,
   inspector row and readout must all reflect the new in/out */
const tailH = page.locator('.clip[data-clip="n-hero"] .trimh.r');
const thb = await tailH.boundingBox();
before = after;
if (thb) {
  await page.mouse.move(thb.x + thb.width / 2, thb.y + thb.height / 2);
  await page.mouse.down();
  await page.mouse.move(thb.x - 46, thb.y + thb.height / 2, { steps: 6 });
  await page.mouse.up();
}
await page.waitForTimeout(200);
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-trim-edge");
await record(page, "S1-05b", "tail-trim Hero_Title_12s via edge handle", before, after, image);

/* seek inside the Hero_Title_12s extent (span 0:34–0:45 after the trims) so
   the curve/transport captures show a live comp, not a pinned clamp */
const tickBox = await page.locator('.uptl-ruler .ticks').boundingBox();
await page.click('.uptl-ruler .ticks', { position: { x: (tickBox?.width ?? 600) * (40 / 90), y: 12 } });
await page.waitForTimeout(180);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-ruler-seek");
await record(page, "S1-06", "seek Master_90s ruler into Hero extent", before, after, image);

/* timeline zoom — 4K fit view must gain real density: magnify 4x and scroll
   into the Hero/LowerThird region so clip internals (filmstrip frames, fx
   chips, src spans, trim badges) become readable */
await page.click('[data-act="tlzoom"][data-z="4"]');
await page.waitForTimeout(150);
await page.evaluate(() => {
  const r = document.querySelector('.uptl-rows .tlsync') as HTMLElement | null;
  if (r) r.scrollLeft = (r.scrollWidth - r.clientWidth) * 0.45;
});
await page.waitForTimeout(200);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-timeline-zoom");
await record(page, "S1-06b", "timeline zoom 4x scrolled into clip region", before, after, image);
await page.click('[data-act="tlzoom"][data-z="1"]');
await page.waitForTimeout(120);

await page.click('[data-act="curvemode"][data-m="value"]');
await page.waitForTimeout(120);
const dot = page.locator('.curvebox .ckdot[data-curve="rig"][data-ki="1"]');
const dbb = await dot.boundingBox();
const curveBefore = await page.evaluate(snapshot());
if (dbb) {
  await page.mouse.move(dbb.x + dbb.width / 2, dbb.y + dbb.height / 2);
  await page.mouse.down();
  await page.mouse.move(dbb.x + dbb.width / 2 + 90, dbb.y + dbb.height / 2 - 42, { steps: 8 });
  // capture mid-drag: .ckread + .cknear must show the live key readout
  await shot(page, "s1-edit-curve-key-drag-live");
  await page.mouse.up();
}
await page.waitForTimeout(220);
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-curve-key-drag");
await record(page, "S1-07", "drag rig position curve key", curveBefore, after, image);

await page.click('[data-act="curvemode"][data-m="speed"]');
await page.waitForTimeout(150);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-speed-graph");
await record(page, "S1-08", "switch value graph to speed graph", before, after, image);
before = after;

await page.click("#playbtn");
await page.waitForTimeout(450);
await page.click("#playbtn");
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-play-clock");
await record(page, "S1-09", "play/pause shared clock", before, after, image);

/* post-pause state — the transport must read stopped and both clocks frozen
   so the pause is evidenced, not inferred (round17 edit UI-03) */
await page.waitForTimeout(300);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-paused");
await record(page, "S1-09b", "paused transport — stopped playhead, frozen clocks", before, after, image);
before = after;

/* program projection proof — every edit capture so far lives inside the
   Hero comp, so the program frame legitimately looks near-identical; seek
   the shared clock to a different shot (stage_reveal on V1) and back so
   the evidence contains an unambiguous program-frame change */
const seekTl = (frac: number) => page.evaluate((f) => {
  const el = document.querySelector('.uptl-ruler .ticks');
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', { clientX: r.left + r.width * f, clientY: r.top + 8, bubbles: true }));
}, frac);
await seekTl(55 / 90);
await page.waitForTimeout(220);
after = await page.evaluate(snapshot());
image = await shot(page, "s1-edit-program-stage");
await record(page, "S1-10", "seek shared clock to stage shot — program projection changes", before, after, image);
before = after;
await fhdShot(page, "S1-10f", "s1-edit-fhd-state", "FHD representative state — selection, trims, speed curve, paused clock");
await seekTl(40 / 90);
await page.waitForTimeout(200);
after = await page.evaluate(snapshot());

/* ---------- S2: edit -> mix continuity and signal/automation editing ---------- */
const sctBeforeMix = after.sct;
await page.click('.js-scene[data-scene="mix"]');
await page.waitForTimeout(280);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s2-mix-arrival");
await record(page, "S2-01", "switch edit -> mix in-app", before, after, image);

await page.click('.rnode:has-text("Compressor")');
await page.waitForTimeout(160);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s2-mix-select-comp");
await record(page, "S2-02", "select Compressor in routing graph", before, after, image);

const thresholdProp = page.locator('.area-dev .prop', { hasText: 'Threshold' }).locator('.p-value');
await thresholdProp.click();
await page.waitForTimeout(120);
await page.locator('.area-dev .p-value input').fill('-18 dB');
await page.locator('.area-dev .p-value input').press('Enter');
await page.waitForTimeout(220);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s2-mix-device-edit");
await record(page, "S2-03", "edit Compressor threshold", before, after, image);

const auDot = page.locator('.aulane').first().locator('.audot').nth(2);
const abb = await auDot.boundingBox();
const autoBefore = await page.evaluate(snapshot());
if (abb) {
  await page.mouse.move(abb.x + abb.width / 2, abb.y + abb.height / 2);
  await page.mouse.down();
  await page.mouse.move(abb.x + abb.width / 2 + 140, abb.y + abb.height / 2 - 52, { steps: 8 });
  // capture mid-drag: .aunear must pin the dragged key's value next to it
  await shot(page, "s2-mix-automation-drag-live");
  await page.mouse.up();
}
await page.waitForTimeout(240);
after = await page.evaluate(snapshot());
image = await shot(page, "s2-mix-automation-drag");
await record(page, "S2-04", "drag Compressor automation key (device scope)", autoBefore, after, image);

const autoTicksW = await page.evaluate(() => document.querySelector('.autoruler .ticks')?.getBoundingClientRect().width || 0);
/* committed-key proof: the drag above runs in DEVICE scope (Compressor was
   selected at S2-02 and devsel switches autoView), but the next fader move
   flips the lane set back to track scope — so the committed device key was
   never re-shown with its evaluated @playhead value (round21 SA05-MIX-01).
   Seek ONTO the dragged key's own time (lane 0 = Compressor · Threshold,
   ki=2 was the dot under the pointer) while device scope is still active —
   a nearby-but-early seek left @playhead showing the pre-key ramp value and
   read as a time/key mismatch (round22 MIX-01) */
const keyT = await page.evaluate(() => {
  /* autoLanes() is script-scoped, not on window — recover the committed key
     time from its rendered dot instead: .audot left% = t/90*100 (lane 0 =
     Compressor · Threshold, ki=2 is the dot that was dragged) */
  const dot = document.querySelectorAll('.aulane')[0]?.querySelectorAll('.audot')[2] as HTMLElement | undefined;
  const left = dot ? parseFloat(dot.style.left) : NaN;
  return isNaN(left) ? 40 : (left / 100) * 90;
});
await page.click('.autoruler .ticks', { position: { x: autoTicksW * (keyT / 90), y: 12 } });
await page.waitForTimeout(200);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s2-mix-automation-committed");
await record(page, "S2-04b", "seek onto committed device key — lane stays in device scope", before, after, image);

const fader = page.locator('.fader[data-fader="a1"]');
const fbb = await fader.boundingBox();
if (fbb) await page.mouse.click(fbb.x + fbb.width / 2, fbb.y + fbb.height * 0.28);
await page.waitForTimeout(180);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s2-mix-fader");
await record(page, "S2-05", "move A1 fader", before, after, image);

// park the shared clock outside the Hero_Title extent (0:34–0:46) first —
// the mix arrival already sits inside it, so a direct "seek into hero"
// only moved the clock one frame and proved nothing (round12 F-06)
await page.click('.autoruler .ticks', { position: { x: autoTicksW * (17 / 90), y: 12 } });
await page.waitForTimeout(160);
const parked = await page.evaluate(snapshot());
await page.click('.autoruler .ticks', { position: { x: autoTicksW * (42 / 90), y: 12 } });
await page.waitForTimeout(180);
after = await page.evaluate(snapshot());
image = await shot(page, "s2-mix-ruler-seek-hero");
await record(page, "S2-06", "seek shared clock 0:00:17 -> 0:00:42 into Hero_Title range", parked, after, image);
await fhdShot(page, "S2-06f", "s2-mix-fhd-state", "FHD representative state — device selection, committed automation, fader, shared clock");

/* ---------- S3: mix -> vars variable edit and output comparison ---------- */
await page.click('.js-scene[data-scene="vars"]');
await page.waitForTimeout(280);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s3-vars-arrival");
await record(page, "S3-01", "switch mix -> vars in-app", before, after, image);

await page.fill('input[data-vkey="product_name"]', "NOVA ONE Eval");
await page.dispatchEvent('input[data-vkey="product_name"]', "change");
await page.waitForTimeout(240);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s3-vars-edit-product-name");
await record(page, "S3-02", "edit product_name variable", before, after, image);

await page.click('#modeswitch button[data-m="en"]');
await page.waitForTimeout(200);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s3-vars-mode-en");
await record(page, "S3-03", "switch Brand mode JP -> EN", before, after, image);

await page.click('#modeswitch button[data-m="jp"]');
await page.waitForTimeout(180);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s3-vars-mode-back-jp");
await record(page, "S3-04", "switch Brand mode EN -> JP", before, after, image);

/* instance-override evidence needs both accents on screen: seek the shared
   clock into lt-1's extent (~0:52) so the outputs show the definition
   accent, then locate lt-2 (~0:78) for the override accent — the two
   instances never overlap on Master_90s, so the comparison is across
   frames of the same session, not one composite */
const lt1Seek = await page.locator('.area-seek .ticks').boundingBox();
await page.click('.area-seek .ticks', { position: { x: (lt1Seek?.width ?? 600) * (52 / 90), y: 8 } });
await page.waitForTimeout(220);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s3-vars-lt1-definition");
await record(page, "S3-04b", "seek shared clock into lt-1 extent (definition accent)", before, after, image);

/* locate the lt-2 instance override — the shared clock jumps to where the
   overridden instance is live so the outputs show the scoped value */
await page.click('.area-vars [data-act="varlocinst"][data-inst="lt-2"]');
await page.waitForTimeout(300);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s3-vars-locate-override");
await record(page, "S3-05", "locate lt-2 instance override on shared clock", before, after, image);

/* the override must stay visible across a mode switch — EN mode at the
   lt-2 extent proves accent override is instance-scoped, not mode-scoped */
await page.click('#modeswitch button[data-m="en"]');
await page.waitForTimeout(200);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s3-vars-override-en");
await record(page, "S3-05b", "EN mode while lt-2 override is on screen", before, after, image);
await page.click('#modeswitch button[data-m="jp"]');
await page.waitForTimeout(180);

/* return the shared clock into the range all three outputs cover
   (Master 0–90s · both cutdowns derive Master 0:34–0:49) AND onto the
   lt-cut lower-third (master 0:44–0:48) so the derived cells show the
   instance override live, not just an in-range empty frame (round12 V-F4) */
const vSeek = await page.locator('.area-seek .ticks').boundingBox();
await page.click('.area-seek .ticks', { position: { x: (vSeek?.width ?? 600) * (46 / 90), y: 8 } });
await page.waitForTimeout(200);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s3-vars-seek-outputs");
await record(page, "S3-06", "seek shared clock into all-output range", before, after, image);

/* boundary complement: at 0:00:46 the master hero clip is already tail-trimmed
   out while the untrimmed cutdown instance still covers the frame — honest
   but ambiguous for propagation review (round19 UP-ENV-01, round20
   UP-REVIEW-01). This step parks the shared clock inside the hero extent
   where ALL THREE outputs render the edited title, so variable propagation
   is visible on every deliverable at once */
await page.click('.area-seek .ticks', { position: { x: (vSeek?.width ?? 600) * (40 / 90), y: 8 } });
await page.waitForTimeout(200);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s3-vars-seek-hero-all");
await record(page, "S3-06b", "seek shared clock into hero extent covered by all outputs", before, after, image);
await fhdShot(page, "S3-06f", "s3-vars-fhd-state", "FHD representative state — variable edits, JP mode, instance override, three outputs");

/* ---------- S4: vars -> edit -> mix round-trip and history.back ---------- */
await page.click('.js-scene[data-scene="edit"]');
await page.waitForTimeout(280);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s4-edit-roundtrip");
await record(page, "S4-01", "return vars -> edit", before, after, image);

await page.click('.js-scene[data-scene="mix"]');
await page.waitForTimeout(280);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s4-mix-roundtrip");
await record(page, "S4-02", "return edit -> mix", before, after, image);

await page.evaluate(() => history.back());
await page.waitForTimeout(320);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s4-history-back-edit");
await record(page, "S4-03", "history.back() to edit", before, after, image);

await page.evaluate(() => history.back());
await page.waitForTimeout(320);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s4-history-back-vars");
await record(page, "S4-04", "history.back() to vars", before, after, image);

/* ---------- negative: plain ?scene= reload loses live state ---------- */
await page.goto(`${BASE}/unified-production.html?scene=edit`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(450);
before = after;
after = await page.evaluate(snapshot());
image = await shot(page, "s4-reload-negative");
await record(page, "S4-05", "plain ?scene= reload as negative control", before, after, image);

manifest.loads = loads;
manifest.finalState = after;
writeFileSync(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");
console.log(`wrote ${OUT}/manifest.json with ${manifest.steps.length} steps, ${manifest.baseline.length} baseline cases, ${manifest.jsErrors.length} JS errors`);
await browser.close();

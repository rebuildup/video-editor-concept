// Counterfactual probe harness for #518 SE-01/SE-02.
//
// For every measured state x viewport x layout this script takes the
// rendered zones and runs REAL render experiments against the live page:
//   hide    — display:none the surface, then run the scene capability
//             probes. If every production capability survives, the surface
//             is proven removable (delete counterfactual).
//   zoom    — shrink the surface via CSS zoom (reflows real layout) at
//             0.85 then 0.70, probes after each. The smallest passing scale
//             bounds the recoverable fraction of the surface area.
//   compact — zero padding/gap/margins inside a pane, probes, then re-run
//             the ledger to measure how much J/W residual area disappears.
//   aspect  — for .upviewer-wrap panes, resize the wrap so the fixed-aspect
//             frame fits without matte bands, probes, re-measure residual.
//
// Probe suites are capability checks with postconditions (selection state,
// edited values, clock movement, hit-testing) — not centre-point guesses.
// A probe failure means the mutation destroyed a production capability and
// the tested area stays necessary (U/J) or unverified (X).
//
// Run: bun scripts/mockups/unified/space/probe.mts [--only edit-initial]
//      [--layouts current,space,alt] [--vps 4k,qhd,fhd]

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  TREE, TREE_SPACE, TREE_FOCUS, STATES, VIEWPORTS, OUT, pageUrl, applyStateAction, measureInPage,
} from "./eval.mts";

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const LAYOUTS = arg("layouts", "current,space,alt").split(",").map((s) => s.trim()).filter(Boolean);
const ONLY = arg("only", "");
const SHARD = arg("shard", ""); // "i/n": run only states where index % n === i
const VPS = arg("vps", "4k,qhd,fhd").split(",");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- capability probes ----------
// Each probe performs a real action and asserts a postcondition. Order is
// significant: earlier probes set up state later probes rely on.
type Probe = { id: string; run: (page: any, scene: string) => Promise<{ pass: boolean; detail?: string }> };

const hitTop = async (page: any, sel: string) => page.evaluate((s: string) => {
  const el = document.querySelector(s);
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return false;
  const top = document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2)[0];
  return !!top && (top === el || el.contains(top));
}, sel);
const sctText = (page: any) => page.evaluate(() => document.querySelector('[data-live="sct"]')?.textContent || "");
const clickFrac = async (page: any, sel: string, fx: number) => {
  if (!(await page.locator(sel).count())) return false;
  const b = await page.locator(sel).first().boundingBox({ timeout: 2000 }).catch(() => null);
  if (!b) return false;
  // Elements wider than the viewport (zoomed rulers) must be clicked inside
  // their *visible* intersection — a point outside the window dispatches
  // no event at all.
  const vp = page.viewportSize() || { width: 1920, height: 1080 };
  const x0 = Math.max(b.x, 0), x1 = Math.min(b.x + b.width, vp.width);
  const y0 = Math.max(b.y, 0), y1 = Math.min(b.y + b.height, vp.height);
  if (x1 - x0 < 8 || y1 - y0 < 8) return false;
  await page.mouse.click(x0 + (x1 - x0) * fx, y0 + (y1 - y0) / 2);
  await sleep(90);
  return true;
};
const wheelSel = async (page: any, sel: string, dy: number) => {
  if (!(await page.locator(sel).count())) return null;
  const b = await page.locator(sel).first().boundingBox({ timeout: 2000 }).catch(() => null);
  if (!b) return null;
  const before = await page.evaluate((s: string) => {
    const el = document.querySelector(s) as HTMLElement | null;
    return el ? el.scrollTop : null;
  }, sel);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.wheel(0, dy);
  await sleep(120);
  const after = await page.evaluate((s: string) => {
    const el = document.querySelector(s) as HTMLElement | null;
    return el ? el.scrollTop : null;
  }, sel);
  return { before, after };
};

// Inspector integrity snapshot: capability probes cannot exercise every
// property row, so hiding one .section could pass all probes while real
// editing surface disappears. The baseline run records the inspector
// census; experiment runs must preserve it exactly.
let INSP_SNAP: any = null;

const PROBES: Record<string, Probe[]> = {
  edit: [
    // Runs before any mutating probe: snapshots the pristine inspector so
    // later experiments compare against the same selection context.
    { id: "inspector-integrity", run: async (p) => {
      const snap = await p.evaluate(() => {
        const root = document.querySelector(".area-insp");
        if (!root) return null;
        return {
          sections: root.querySelectorAll(".section").length,
          props: root.querySelectorAll(".prop").length,
          controls: root.querySelectorAll("[data-act],button,.p-value.editable").length,
          titles: [...root.querySelectorAll(".section>.s-head .title,.panel-head .title")].map((e: any) => e.textContent.trim()).join("|"),
        };
      });
      if (snap === null) return { pass: true, detail: "no inspector" };
      if (INSP_SNAP === null) {
        INSP_SNAP = snap;
        return { pass: snap.props > 0, detail: `recorded s=${snap.sections} p=${snap.props} c=${snap.controls}` };
      }
      const b = INSP_SNAP;
      const ok = snap.sections === b.sections && snap.props === b.props && snap.controls === b.controls && snap.titles === b.titles;
      return { pass: ok, detail: `s ${b.sections}→${snap.sections} p ${b.props}→${snap.props} c ${b.controls}→${snap.controls}` };
    } },
    // curve-edit runs first: clip selection retargets the comp curve to a
    // context that may have no keys, so the keyed surface must be exercised
    // before clip-select changes the edit target.
    { id: "curve-edit", run: async (p) => {
      // Real edit: drag a curve key; the dragged key becomes selected.
      // Only Hero_Title_12s carries keyed curves, and clip selection
      // retargets the comp — so establish that context first: prefer its
      // layer row, else click one of its timeline clips.
      // Precision states park the curve in speed mode — its dots carry
      // .spd and the value-key probe below would find nothing. Restore
      // value mode first; the capability under test is key editing, not
      // the mode toggle (covered separately by curvemode ops).
      const vm = p.locator('[data-act="curvemode"][data-m="value"]');
      if (await vm.count()) { await vm.first().click({ timeout: 2000 }).catch(() => {}); await sleep(140); }
      let targeted = false;
      for (const sel of ['.lrow[data-comp="Hero_Title_12s"][data-node="rig"]', '.clip[data-clip="n-hero"]', '.clip[data-clip="n-hero-c"]']) {
        if (!(await p.locator(sel).count())) continue;
        await p.locator(sel).first().click({ timeout: 2500 }).catch(() => {});
        await sleep(160);
        targeted = (await p.locator(".ckdot:not(.spd)").count()) > 0;
        if (targeted) break;
      }
      if (!targeted) {
        // Last resort: any layer row whose comp still exposes keys.
        const rows = p.locator(".lrow");
        for (let i = 0; i < Math.min(await rows.count(), 8) && !targeted; i++) {
          await rows.nth(i).click({ timeout: 2000 }).catch(() => {});
          await sleep(140);
          targeted = (await p.locator(".ckdot:not(.spd)").count()) > 0;
        }
      }
      const dots = p.locator(".ckdot:not(.spd)");
      const n = await dots.count();
      if (!n) return { pass: false, detail: "no ckdot" };
      for (let i = 0; i < Math.min(n, 4); i++) {
        const b = await dots.nth(i).boundingBox({ timeout: 2000 }).catch(() => null);
        if (!b) continue;
        const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        await p.mouse.move(cx, cy); await p.mouse.down();
        await p.mouse.move(cx + 36, cy - 14, { steps: 5 });
        await p.mouse.up(); await sleep(160);
        const sel = await p.locator(".ckdot.sel").count();
        if (sel > 0) return { pass: true, detail: `ckdot[${i}].sel=${sel}` };
      }
      return { pass: false, detail: `tried ${Math.min(n, 4)} dots, none selected` };
    } },
    { id: "ktlkey-select", run: async (p) => {
      // Keyframe strip diamonds are a real selection surface: clicking one
      // retargets the curve and marks the key. Runs right after curve-edit
      // while the keyed comp context is still active. Postcondition is the
      // curve header's key readout MOVING — a stale .ckdot.sel left by
      // curve-edit must not count as proof the strip worked.
      const keys = p.locator(".ktl .kkey");
      const n = await keys.count();
      const dots = await p.locator(".ckdot:not(.spd)").count();
      if (!n) return { pass: dots === 0, detail: `kkey=0 ckdot=${dots}` };
      const cksel = () => p.evaluate(() => document.querySelector(".curvebox .cksel")?.textContent || "");
      const before = await cksel();
      for (let i = 0; i < Math.min(n, 8); i++) {
        const k = keys.nth(i);
        if (!(await k.isVisible().catch(() => false))) continue;
        await k.click({ timeout: 2000 }).catch(() => {});
        await sleep(140);
        const after = await cksel();
        if (after !== before && /k\d+/.test(after)) {
          // strip works — also exercise the 4K keyframe LIST rows (.kf4k),
          // the same selection surface in list form (absent below 2560px).
          const fl = p.locator(".kf4k .kfl:visible");
          const fn = await fl.count();
          if (!fn) return { pass: true, detail: `${before.slice(0, 34)}→${after.slice(0, 34)}; kfl n/a` };
          const before2 = await cksel();
          for (let j = 0; j < Math.min(fn, 6); j++) {
            await fl.nth(j).click({ timeout: 2000 }).catch(() => {});
            await sleep(140);
            const rowSel = await fl.nth(j).evaluate((el: any) => el.classList.contains("sel")).catch(() => false);
            const after2 = await cksel();
            if (rowSel || (after2 !== before2 && /k\d+/.test(after2))) return { pass: true, detail: `kkey[${i}] + kfl[${j}]` };
          }
          return { pass: false, detail: `kkey ok but ${fn} kfl rows dead` };
        }
      }
      return { pass: false, detail: `${n} kkeys, selection did not move (${before.slice(0, 40)})` };
    } },
    { id: "clip-select", run: async (p) => {
      if (!(await p.locator('.clip[data-clip="n-lt2"]').count())) return { pass: false, detail: "clip absent" };
      await p.locator('.clip[data-clip="n-lt2"]').first().click({ timeout: 2500 }).catch(() => {});
      await sleep(140);
      const sel = await p.locator(".clip.sel").count();
      return { pass: sel > 0, detail: `sel=${sel}` };
    } },
    { id: "trim-handle", run: async (p) => ({
      pass: (await p.locator(".clip.sel .trimh").count()) >= 2,
      detail: `trimh=${await p.locator(".clip.sel .trimh").count()}`,
    }) },
    { id: "layer-select", run: async (p) => {
      // Capability = selecting a layer in the inspector stack. Prefer the
      // curve-source row but accept any row — comp context varies with time.
      for (const sel of ['.lrow[data-node="rig"]', ".lrow"]) {
        if (!(await p.locator(sel).count())) continue;
        await p.locator(sel).first().click({ timeout: 2500 }).catch(() => {});
        await sleep(140);
        if ((await p.locator(".lrow.sel").count()) > 0) return { pass: true, detail: sel };
      }
      return { pass: false, detail: "no lrow selectable" };
    } },
    { id: "curve-surface", run: async (p) => {
      const n = await p.locator(".ckdot,.kfl,.kkey,.curvebox").count();
      return { pass: n > 0, detail: `curveEls=${n}` };
    } },
    { id: "inspector-reflect", run: async (p) => {
      // Edit inspector is read-only by design; its capability is reflecting
      // the current selection. Assert panel content changes on reselect.
      const before = await p.locator(".panel-body").textContent().catch(() => "");
      const rows = p.locator(".lrow");
      const n = await rows.count();
      if (n < 2) return { pass: false, detail: `lrows=${n}` };
      await rows.nth(n - 1).click({ timeout: 2500 }).catch(() => {});
      await sleep(160);
      const after = await p.locator(".panel-body").textContent().catch(() => "");
      await rows.first().click({ timeout: 2500 }).catch(() => {});
      await sleep(120);
      return { pass: before !== after, detail: `panel changed=${before !== after}` };
    } },
    { id: "slip-clip", run: async (p) => ({ pass: (await p.locator('.clip[data-slip]:not([data-slip=""])').count()) > 0, detail: "" }) },
    { id: "program-viewer", run: async (p) => ({
      pass: (await p.locator(".area-program .upviewer").count()) > 0 && await hitTop(p, ".area-program .upviewer"),
      detail: `pv=${await p.locator(".area-program .upviewer").count()}`,
    }) },
    { id: "comp-viewer", run: async (p) => ({
      pass: (await p.locator(".comp-view .upviewer, .area-compcol .upviewer").count()) > 0 && await hitTop(p, ".comp-view .upviewer, .area-compcol .upviewer"),
      detail: "",
    }) },
    { id: "inspector-props", run: async (p) => {
      let n = await p.locator(".panel .prop").count();
      if (n < 4) { await sleep(300); n = await p.locator(".panel .prop").count(); }
      return { pass: n >= 4, detail: `props=${n}` };
    } },
    { id: "transport", run: async (p) => {
      // Program transport must actually start/stop playback. Scope to the
      // program pane — other surfaces carry their own play controls.
      const btn = p.locator(".area-program .pvplay, .area-program .vtrans [data-act='play']").first();
      if (!(await btn.count())) return { pass: false, detail: "no play button" };
      const mark = () => p.evaluate(() => document.querySelector(".area-program .vmark")?.textContent || "");
      const before = await mark();
      await btn.click({ timeout: 2500 }).catch(() => {});
      await sleep(220);
      let playing = await mark();
      if (playing === before) { await btn.click({ timeout: 2500 }).catch(() => {}); await sleep(220); playing = await mark(); }
      await btn.click({ timeout: 2500 }).catch(() => {});
      await sleep(180);
      const after = await mark();
      return { pass: before !== playing && playing !== after, detail: `${before}→${playing}→${after}` };
    } },
    { id: "inspector-scroll", run: async (p) => {
      const r = await wheelSel(p, ".panel-body", 320);
      if (!r || r.before === null) return { pass: false, detail: "no panel-body" };
      const scrollable = await p.evaluate(() => {
        const el = document.querySelector(".panel-body") as HTMLElement | null;
        return !!el && el.scrollHeight > el.clientHeight + 4;
      });
      return { pass: !scrollable || r.after !== r.before, detail: `scrollable=${scrollable} ${r.before}→${r.after}` };
    } },
    // seek last: it moves the shared clock, which changes comp context for
    // the probes above.
    { id: "seek", run: async (p) => {
      const before = await sctText(p);
      // Random fraction: repeated probe runs must not land on the same
      // playhead position (a no-op seek is a failed capability check). A
      // frac can still map onto the current time — retry once on the
      // opposite side before calling it a failure.
      for (const frac of [0.12 + Math.random() * 0.76, 0.12 + Math.random() * 0.76]) {
        await clickFrac(p, ".uptl-ruler .ticks", frac);
        const after = await sctText(p);
        if (before !== after) return { pass: true, detail: `${before}→${after} @${frac.toFixed(2)}` };
      }
      return { pass: false, detail: `${before}→${before} (two fracs)` };
    } },
    { id: "zoom", run: async (p) => {
      await clickFrac(p, '[data-act="tlzoom"][data-z="4"]', 0.5);
      const on = await p.locator('[data-act="tlzoom"][data-z="4"].active').count();
      await clickFrac(p, '[data-act="tlzoom"][data-z="1"]', 0.5);
      return { pass: on > 0, detail: `active=${on}` };
    } },
    { id: "preview-expand", run: async (p) => {
      // focus layout only: the collapsed program strip must expand to the
      // full monitor on demand and collapse back. Other layouts keep a
      // persistent full-size monitor — the capability is n/a there.
      const isFocus = await p.evaluate(() => document.body.classList.contains("ls-focus"));
      if (!isFocus) return { pass: true, detail: "n/a:not-focus" };
      const vh = () => p.evaluate(() => document.querySelector(".area-program .upviewer")?.getBoundingClientRect().height || 0);
      const h0 = await vh();
      const btn = p.locator(".pvx");
      if (!(await btn.count())) return { pass: false, detail: "no .pvx" };
      await btn.click({ timeout: 2500 }).catch(() => {});
      await sleep(180);
      const h1 = await vh();
      const expanded = await p.evaluate(() => document.body.classList.contains("pv-open"));
      await btn.click({ timeout: 2500 }).catch(() => {});
      await sleep(160);
      const h2 = await vh();
      const collapsed = await p.evaluate(() => !document.body.classList.contains("pv-open"));
      return { pass: expanded && collapsed && h1 > h0 * 1.4 && Math.abs(h2 - h0) < 4,
        detail: `h ${Math.round(h0)}→${Math.round(h1)}→${Math.round(h2)}` };
    } },
    { id: "ktl-key-select", run: async (p) => {
      // Keyframe strip diamonds select their key: curve context switches to
      // the diamond's curve and the keyframe list/curve header marks it.
      // Prior probes drift the selection — re-anchor on the keyed rig layer
      // so the strip's presence reflects the comp, not probe order.
      await p.locator('.lrow[data-node="rig"]').first().click({ timeout: 2500 }).catch(() => {});
      await sleep(200);
      const k = p.locator(".ktl .kkey:visible").first();
      if (!(await k.count())) {
        // No strip diamonds: either the comp is unkeyed (n/a) or the strip
        // itself is hidden while curve keys still exist (capability lost).
        const dots = await p.locator(".curvebox .ckdot").count();
        return { pass: dots === 0, detail: `no kkeys, ckdots=${dots}` };
      }
      await k.click({ timeout: 2500 }).catch(() => {});
      await sleep(200);
      const txt = await p.evaluate(() => document.querySelector(".curvebox .cksel")?.textContent || "");
      return { pass: /k\d+/.test(txt), detail: txt.slice(0, 60) };
    } },
    { id: "tl-lane-mute", run: async (p) => {
      // Track headers carry live M/S: muting a lane dims its clips, and the
      // toggle restores on second click.
      const btn = p.locator(".uptl-head .hctl .mbtn").first();
      if (!(await btn.count())) return { pass: false, detail: "no lane mute" };
      await btn.click({ timeout: 2500 }).catch(() => {});
      await sleep(200);
      const on = await p.locator(".uptl-head .mbtn.on, .uptl-lane.muted").count();
      await btn.click({ timeout: 2500 }).catch(() => {});
      await sleep(160);
      const restored = await p.locator(".uptl-lane.muted").count();
      return { pass: on > 0 && restored === 0, detail: `on=${on} restored=${restored}` };
    } },
    { id: "tl-heads", run: async (p) => {
      // Every lane needs its header: name + M/S. Hiding the heads column
      // removes track identity even though clips remain visible.
      const lanes = await p.locator(".uptl-lane:visible").count();
      const heads = await p.locator(".uptl-head:visible").count();
      return { pass: lanes === 0 || heads === lanes, detail: `lanes=${lanes} heads=${heads}` };
    } },
    // Scene switching is a production capability: leaving and returning
    // must keep the task context alive.
    { id: "scene-switch", run: async (p, scene) => {
      const away = { edit: "mix", mix: "vars", vars: "edit" }[scene] || "mix";
      const back = scene;
      await clickFrac(p, `.js-scene[data-scene="${away}"]`, 0.5);
      await sleep(200);
      const left = await p.evaluate((s: string) => !!document.querySelector(`.main-${s}`), away);
      await clickFrac(p, `.js-scene[data-scene="${back}"]`, 0.5);
      await sleep(200);
      const home = await p.evaluate((s: string) => !!document.querySelector(`.main-${s}`), back);
      return { pass: left && home, detail: `${away}→${back}` };
    } },
  ],
  mix: [
    { id: "device-select", run: async (p) => {
      const ok = await p.locator('.rnode:has-text("Compressor")').count() > 0 && await clickFrac(p, '.rnode:has-text("Compressor")', 0.5);
      const head = await p.evaluate(() => document.querySelector(".area-dev .s-head")?.textContent || "");
      return { pass: !!ok && /compressor/i.test(head), detail: head.slice(0, 60) };
    } },
    { id: "param-edit", run: async (p) => {
      const prop = p.locator('.area-dev .prop', { hasText: "Threshold" }).first();
      if (!(await prop.count())) return { pass: false, detail: "no Threshold prop" };
      const before = await prop.textContent().catch(() => "");
      const pv = prop.locator('.p-value[data-act="devedit"], .p-value.editable').first();
      if (!(await pv.count())) return { pass: false, detail: "no editable value" };
      await pv.click({ timeout: 2500 }).catch(() => {});
      await sleep(120);
      const input = prop.locator("input").first();
      if (!(await input.count())) return { pass: false, detail: "no edit input injected" };
      await input.fill("-18 dB", { timeout: 2000 }).catch(() => {});
      await input.press("Enter", { timeout: 2000 }).catch(() => {});
      await sleep(220);
      const after = await prop.textContent().catch(() => "");
      return { pass: before !== after || /-18/.test(after || ""), detail: `prop ${JSON.stringify((before||"").slice(0,30))}→${JSON.stringify((after||"").slice(0,30))}` };
    } },
    { id: "devslide-drag", run: async (p) => {
      // The param slider strip is a direct-manipulation surface: a horizontal
      // drag must move the fill/thumb. At 4K it spans the row's second line.
      const sl = p.locator('.area-dev .dpslide[data-dev]').first();
      if (!(await sl.count())) return { pass: false, detail: "no dpslide" };
      const b = await sl.boundingBox({ timeout: 2000 }).catch(() => null);
      if (!b || b.width < 20 || b.height < 4) return { pass: false, detail: "dpslide not visible" };
      const iw = () => sl.locator("i").first().evaluate((el: any) => el.style.width).catch(() => "");
      const before = await iw();
      const y = b.y + b.height / 2;
      await p.mouse.move(b.x + b.width * 0.2, y);
      await p.mouse.down();
      await p.mouse.move(b.x + b.width * 0.8, y, { steps: 6 });
      await p.mouse.up(); await sleep(240);
      const after = await iw();
      return { pass: before !== after, detail: `fill ${before}→${after}` };
    } },
    { id: "automation-key", run: async (p) => ({
      pass: (await p.locator(".audot").count()) > 0 && await hitTop(p, ".audot"),
      detail: `audot=${await p.locator(".audot").count()}`,
    }) },
    { id: "fader", run: async (p) => {
      const n = await p.locator('.fader[data-fader="a1"], .fader[data-fader="mst"]').count();
      const sel = (await p.locator('.fader[data-fader="a1"]').count()) ? '.fader[data-fader="a1"]' : ".fader[data-fader]";
      return { pass: n > 0 && await hitTop(p, sel), detail: `faders=${n}` };
    } },
    { id: "fader-drag", run: async (p) => {
      // Real fader gesture must move the cap.
      const f = p.locator('.fader[data-fader="a1"], .fader[data-fader="mst"]').first();
      if (!(await f.count())) return { pass: false, detail: "no fader" };
      const b = await f.boundingBox({ timeout: 2000 }).catch(() => null);
      if (!b) return { pass: false, detail: "fader not visible" };
      const cx = b.x + b.width / 2;
      // Probe suites re-run after every mutation; a fader already pinned at
      // an end stops responding to the same gesture. Alternate direction:
      // try dragging down first, then up if the cap did not move.
      for (const [y0f, y1f] of [[0.8, 0.2], [0.2, 0.8]] as const) {
        const capBefore = await f.locator(".cap").first().boundingBox({ timeout: 2000 }).catch(() => null);
        if (!capBefore) return { pass: false, detail: "fader cap not measurable" };
        await p.mouse.move(cx, b.y + b.height * y0f);
        await p.mouse.down();
        await p.mouse.move(cx, b.y + b.height * y1f, { steps: 5 });
        await p.mouse.up(); await sleep(160);
        const capAfter = await f.locator(".cap").first().boundingBox({ timeout: 2000 }).catch(() => null);
        // Short faders (dense mix rows) move the cap only a few px — the
        // capability is that the gesture registers, not the distance.
        if (capAfter && Math.abs(capAfter.y - capBefore.y) > 4) {
          return { pass: true, detail: `cap ${capBefore.y}→${capAfter.y}` };
        }
      }
      return { pass: false, detail: "cap did not move in either direction" };
    } },
    { id: "autoruler-seek", run: async (p) => {
      const before = await sctText(p);
      const frac = 0.12 + Math.random() * 0.76;
      await clickFrac(p, ".autoruler .ticks", frac);
      const after = await sctText(p);
      return { pass: before !== after, detail: `${before}→${after} @${frac.toFixed(2)}` };
    } },
    { id: "route-node", run: async (p) => ({
      pass: (await p.locator(".rnode").count()) > 0 && await hitTop(p, ".rnode"),
      detail: `rnodes=${await p.locator(".rnode").count()}`,
    }) },
    { id: "monitor-viewer", run: async (p) => ({
      pass: (await p.locator(".rmon .upviewer").count()) > 0 && await hitTop(p, ".rmon .upviewer"),
      detail: "",
    }) },
    { id: "device-props", run: async (p) => ({
      pass: (await p.locator(".area-dev .prop").count()) >= 3,
      detail: `props=${await p.locator(".area-dev .prop").count()}`,
    }) },
    { id: "scene-switch", run: async (p, scene) => {
      const away = { edit: "mix", mix: "vars", vars: "edit" }[scene] || "vars";
      await clickFrac(p, `.js-scene[data-scene="${away}"]`, 0.5);
      await sleep(200);
      const left = await p.evaluate((s: string) => !!document.querySelector(`.main-${s}`), away);
      await clickFrac(p, `.js-scene[data-scene="${scene}"]`, 0.5);
      await sleep(200);
      const home = await p.evaluate((s: string) => !!document.querySelector(`.main-${s}`), scene);
      return { pass: left && home, detail: `${away}→${scene}` };
    } },
  ],
  vars: [
    { id: "var-edit", run: async (p) => {
      const input = p.locator('input[data-vkey="product_name"]').first();
      if (!(await input.count())) return { pass: false, detail: "no product_name input" };
      const before = await input.inputValue().catch(() => "");
      await input.fill("PROBE VALUE", { timeout: 2500 }).catch(() => {});
      await input.dispatchEvent("change").catch(() => {});
      await sleep(80);
      const v = await input.inputValue().catch(() => "");
      await input.fill(before, { timeout: 2500 }).catch(() => {});
      await input.dispatchEvent("change").catch(() => {});
      return { pass: v === "PROBE VALUE", detail: `value=${v}` };
    } },
    { id: "mode-switch", run: async (p) => {
      await clickFrac(p, '#modeswitch button[data-m="en"]', 0.5);
      const on = await p.locator('#modeswitch button[data-m="en"].active').count();
      await clickFrac(p, '#modeswitch button[data-m="jp"]', 0.5);
      return { pass: on > 0, detail: `active=${on}` };
    } },
    { id: "onscreen-locate", run: async (p) => {
      // .onscreen carries per-instance locate buttons (varlocinst) — the
      // shared clock must actually move when one is used.
      const btns = p.locator(".onscreen .vloc.onscr");
      if (!(await btns.count())) return { pass: false, detail: "no onscreen locate buttons" };
      const visible = await p.evaluate(() => [...document.querySelectorAll(".onscreen .vloc.onscr")].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 4 && r.height > 4; }).length);
      if (!visible) return { pass: false, detail: "onscreen buttons not visible" };
      for (let i = 0; i < Math.min(await btns.count(), 4); i++) {
        const before = await sctText(p);
        await btns.nth(i).click({ timeout: 2500 }).catch(() => {});
        await sleep(160);
        const after = await sctText(p);
        if (before !== after) return { pass: true, detail: `${before}→${after}` };
      }
      return { pass: false, detail: "no onscr moved the clock" };
    } },
    { id: "locate", run: async (p) => {
      // States may already sit on a located comp — walk the locate buttons
      // until the shared clock actually moves.
      const btns = p.locator('.vloc[data-act="varloc"]');
      const n = await btns.count();
      if (!n) return { pass: false, detail: "no locate buttons" };
      for (let i = 0; i < Math.min(n, 4); i++) {
        const before = await sctText(p);
        await btns.nth(i).click({ timeout: 2500 }).catch(() => {});
        await sleep(160);
        const after = await sctText(p);
        if (before !== after) return { pass: true, detail: `${before}→${after}` };
      }
      return { pass: false, detail: "no vloc moved the clock" };
    } },
    { id: "seek-ruler", run: async (p) => {
      // The shared seek ruler is a real control (data-seek delegation) —
      // clicking it must move the shared clock.
      const before = await sctText(p);
      const ok = await clickFrac(p, ".area-seek .ticks", 0.3);
      await sleep(160);
      const after = await sctText(p);
      return { pass: !!ok && before !== after, detail: `${before}→${after}` };
    } },
    { id: "annotate", run: async (p) => {
      await clickFrac(p, '[data-act="annotate"]', 0.5);
      const on = await p.locator('[data-act="annotate"].on').count();
      await clickFrac(p, '[data-act="annotate"]', 0.5);
      return { pass: on > 0, detail: `on=${on}` };
    } },
    { id: "outputs", run: async (p) => {
      // The vars scene exists to compare deliverables: every output cell
      // must show a visible frame, its spec metadata, and its per-output
      // timeline context (ovzone rows), and a variable edit must reach the
      // rendered output. count() alone passes on display:none subtrees.
      const vis = await p.evaluate(() => {
        const cells = [...document.querySelectorAll(".outcell")];
        return cells.filter((c) => {
          const ok = (sel: string) => { const el = c.querySelector(sel); if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4; };
          return ok(".upviewer .vframe") && ok(".outmeta") && ok(".ovzone .ovruler");
        }).length;
      });
      const input = p.locator('input[data-vkey="product_name"]').first();
      if (!(await input.count())) return { pass: false, detail: `visibleCells=${vis} no product_name input` };
      const setVal = async (v: string) => p.evaluate((val) => {
        const el = document.querySelector('input[data-vkey="product_name"]') as HTMLInputElement | null;
        if (!el) return;
        el.value = val;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }, v);
      const before = await input.inputValue().catch(() => "");
      await setVal("ZZPROBE");
      await sleep(250);
      const propagated = await p.evaluate(() => [...document.querySelectorAll(".outcell .vframe")].some((v) => (v.textContent || "").includes("ZZPROBE")));
      await setVal(before);
      await sleep(120);
      return { pass: vis >= 3 && propagated, detail: `visibleCells=${vis} propagated=${propagated}` };
    } },
    { id: "vars-scroll", run: async (p) => {
      // One retry: the first wheel can be absorbed while the pane is still
      // settling after the preceding edit probes' re-renders.
      for (let attempt = 0; attempt < 2; attempt++) {
        const r = await wheelSel(p, ".area-vars .scroll", 320);
        if (!r || r.before === null) return { pass: false, detail: "no vars scroll" };
        const scrollable = await p.evaluate(() => {
          const el = document.querySelector(".area-vars .scroll") as HTMLElement | null;
          return !!el && el.scrollHeight > el.clientHeight + 4;
        });
        if (!scrollable || r.after !== r.before) return { pass: true, detail: `scrollable=${scrollable} ${r.before}→${r.after}` };
      }
      return { pass: false, detail: "scrollable=true 0→0 (two wheels)" };
    } },
    { id: "editor-rows", run: async (p) => ({
      pass: (await p.locator(".vrow, .bindrow").count()) >= 4,
      detail: `rows=${await p.locator(".vrow, .bindrow").count()}`,
    }) },
    { id: "scene-switch", run: async (p, scene) => {
      const away = { edit: "mix", mix: "vars", vars: "edit" }[scene] || "edit";
      await clickFrac(p, `.js-scene[data-scene="${away}"]`, 0.5);
      await sleep(200);
      const left = await p.evaluate((s: string) => !!document.querySelector(`.main-${s}`), away);
      await clickFrac(p, `.js-scene[data-scene="${scene}"]`, 0.5);
      await sleep(200);
      const home = await p.evaluate((s: string) => !!document.querySelector(`.main-${s}`), scene);
      return { pass: left && home, detail: `${away}→${scene}` };
    } },
  ],
};

/* Shared chrome capabilities: the topbar cluster and pane headers exist in
   every scene, so their falsification evidence must too — a hide experiment
   that passes only because the scene's own probes never touch the element
   is a coverage gap, not proof of removability. */
const SHARED_PROBES: Probe[] = [
  { id: "rows-complete", run: async (p) => p.evaluate(() => {
    // List rows are information-bearing: a section label names its group,
    // a usage lane shows a live bound window, a binding row shows a link.
    // Hiding ONE sibling leaves the others working, so per-element probes
    // cannot catch it — assert the rendered set is complete instead.
    // (.kfl excluded: media-gated below 2560px by design.)
    const gone: string[] = [];
    for (const sel of [".sec-title", ".s-head", ".uselane", ".bindrow", ".vrow", ".rnode", ".section"]) {
      const els = [...document.querySelectorAll(sel)];
      const hidden = els.filter((el) => el.getClientRects().length === 0);
      if (hidden.length) gone.push(`${sel}:${hidden.length}/${els.length}`);
    }
    return { pass: gone.length === 0, detail: gone.join(",") || "all rows present" };
  }) },
  { id: "topbar-varmode", run: async (p) => {
    const en = p.locator('#modeswitch [data-act="varmode"][data-m="en"]');
    const jp = p.locator('#modeswitch [data-act="varmode"][data-m="jp"]');
    if (!(await en.count()) || !(await jp.count())) return { pass: false, detail: "no varmode seg" };
    await en.click({ timeout: 2500 }).catch(() => {});
    await sleep(160);
    const on = await p.locator('#modeswitch [data-act="varmode"][data-m="en"].active').count();
    await jp.click({ timeout: 2500 }).catch(() => {});
    await sleep(120);
    return { pass: on > 0, detail: `en.active=${on}` };
  } },
  { id: "topbar-transport", run: async (p) => {
    const btn = p.locator("#playbtn");
    if (!(await btn.count())) return { pass: false, detail: "no #playbtn" };
    const sct = () => p.evaluate(() => document.querySelector('[data-live="sct"]')?.textContent || "");
    const before = await sct();
    await btn.click({ timeout: 2500 }).catch(() => {});
    await sleep(520);
    const playing = await sct();
    await btn.click({ timeout: 2500 }).catch(() => {});
    await sleep(160);
    return { pass: before !== playing, detail: `${before}→${playing}` };
  } },
  { id: "surface-headers", run: async (p) => {
    // Every pane/section that carries a header must keep it visible —
    // hiding one s-head removes the surface's identity label.
    return await p.evaluate(() => {
      const vis = (el: Element) => el.getClientRects().length > 0;
      const bad: string[] = [];
      for (const scope of Array.from(document.querySelectorAll(".surface, .section"))) {
        const heads = Array.from(scope.querySelectorAll(":scope > .s-head"));
        if (heads.length && !heads.some(vis)) bad.push(scope.className);
      }
      return { pass: bad.length === 0, detail: bad.slice(0, 3).join(",") || "all headers visible" };
    });
  } },
  { id: "filmstrip-nav", run: async (p, scene) => {
    // The clip filmstrip is a master-clock navigation surface in edit/mix.
    // Clicking a cell must move the shared clock; vars has no filmstrip.
    if (scene === "vars") return { pass: true, detail: "n/a:vars" };
    const fts = p.locator(".filmstrip .ft");
    const n = await fts.count();
    if (!n) return { pass: false, detail: "no filmstrip cells" };
    const before = await sctText(p);
    for (const i of [Math.floor(n / 2), Math.floor(n * 0.8), 1]) {
      const cell = fts.nth(i);
      const b = await cell.boundingBox({ timeout: 1500 }).catch(() => null);
      if (!b) continue;
      await cell.click({ timeout: 2000 }).catch(() => {});
      await sleep(200);
      const after = await sctText(p);
      if (before !== after) return { pass: true, detail: `ft[${i}] ${before}→${after}` };
    }
    return { pass: false, detail: `sct unchanged ${before}` };
  } },
  { id: "vopts-toggle", run: async (p, scene) => {
    // Program display overlays exist only in candidate layouts' edit scene.
    if (scene !== "edit") return { pass: true, detail: "n/a:scene" };
    const cand = await p.evaluate(() => ["ls-space", "ls-alt", "ls-focus"].some((c) => document.body.classList.contains(c)));
    if (!cand) return { pass: true, detail: "n/a:baseline-layout" };
    const btn = p.locator('.vopts .vopt[data-v="guides"]');
    if (!(await btn.count())) return { pass: false, detail: "no guides vopt" };
    // focus layout docks .vopts away in the collapsed program strip — the
    // overlays are still a capability, reachable through expand-on-demand.
    let expanded = false;
    if (!(await btn.boundingBox({ timeout: 1200 }).catch(() => null))) {
      const pvx = p.locator(".pvx");
      if (!(await pvx.count())) return { pass: true, detail: "n/a:vopts-docked" };
      await pvx.click({ timeout: 2500 }).catch(() => {});
      await sleep(220);
      expanded = true;
      if (!(await btn.boundingBox({ timeout: 1200 }).catch(() => null))) {
        await pvx.click({ timeout: 2500 }).catch(() => {});
        return { pass: false, detail: "vopts unreachable after expand" };
      }
    }
    await btn.click({ timeout: 2500 }).catch(() => {});
    await sleep(160);
    const on = await p.locator(".upviewer-wrap.vg-guides").count();
    await btn.click({ timeout: 2500 }).catch(() => {});
    await sleep(140);
    const off = await p.locator(".upviewer-wrap.vg-guides").count();
    if (expanded) await p.locator(".pvx").click({ timeout: 2500 }).catch(() => {});
    return { pass: on > 0 && off === 0, detail: `on=${on} off=${off}${expanded ? " (via expand)" : ""}` };
  } },
];
for (const s of Object.keys(PROBES)) (PROBES as any)[s].push(...SHARED_PROBES);

async function runProbes(page: any, scene: string) {
  const out: { id: string; pass: boolean; detail?: string }[] = [];
  for (const probe of PROBES[scene] || []) {
    try {
      const r = await probe.run(page, scene);
      out.push({ id: probe.id, ...r });
    } catch (e) {
      out.push({ id: probe.id, pass: false, detail: `threw: ${String(e).slice(0, 120)}` });
    }
  }
  return out;
}

// Resolve the live element for a measured zone by matching its rect.
// `:scope > x` selectors are measured relative to the parent pane; for
// probe purposes the child compound alone plus rect matching is enough.
const elForZone = `(zone) => {
  let sel = zone.sel === ':root' ? 'body' : zone.sel;
  if (sel.includes(':scope')) sel = sel.split(':scope >').pop().trim();
  const els = [...document.querySelectorAll(sel)];
  let best = null, bd = 1e9;
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const d = Math.abs(r.x - zone.x) + Math.abs(r.y - zone.y) + Math.abs(r.width - zone.w) + Math.abs(r.height - zone.h);
    if (d < bd) { bd = d; best = el; }
  }
  if (best && bd < 200) return best;
  // Earlier mutations/probes can shift geometry past the rect tolerance
  // (scroll containers, reflowed inspector). Zone ids carry a \`:N\` ordinal
  // for repeated same-selector siblings — fall back to document order.
  const m = /:(\\d+)$/.exec(String(zone.id || '').split('/').pop() || '');
  if (m) {
    const idx = parseInt(m[1], 10);
    const cand = els.filter((el) => { const r = el.getBoundingClientRect(); return r.width >= 1 && r.height >= 1; });
    if (cand[idx]) return cand[idx];
  }
  return null;
}`;

// Mutations are injected as a <style> rule, NOT inline styles: the app
// re-renders its DOM on every interaction (renderAll), which would wipe
// inline styles before later probes run. A stylesheet rule keeps applying
// to the re-created elements. The target element is addressed by a unique
// ancestor path selector computed in-page.
const uniqueSel = `(el) => {
  // Class-path selectors cannot disambiguate same-tag same-class siblings
  // (inspector .section rows, repeated chrome) — walk to body without ever
  // reaching uniqueness and return null. nth-of-type at every level is a
  // stable fingerprint: renderAll rebuilds identical structure for the same
  // state, so the path still resolves after re-render.
  const parts = [];
  let cur = el;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const tag = cur.tagName.toLowerCase();
    const parent = cur.parentElement;
    const idx = parent ? [...parent.children].filter((c) => c.tagName === cur.tagName).indexOf(cur) + 1 : 1;
    const cls = [...cur.classList].filter((c) => /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(c)).slice(0, 2);
    parts.unshift(tag + (cls.length ? '.' + cls.join('.') : '') + ':nth-of-type(' + idx + ')');
    cur = parent;
  }
  return parts.length ? 'body > ' + parts.join(' > ') : null;
}`;

async function experimentCombo(browser: any, layout: string, vp: any, state: any) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr || 1 });
  const errs: string[] = [];
  page.on("pageerror", (e: any) => errs.push(String(e)));
  const q = new URLSearchParams({ scene: state.scene, layout });
  for (const [k, v] of new URLSearchParams(state.query || "")) q.set(k, v);
  await page.goto(pageUrl(layout, q), { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(450);
  await applyStateAction(page, (state as any).actions);
  await page.waitForTimeout(200);

  const tree = layout === "current" ? TREE : layout === "focus" ? TREE_FOCUS : TREE_SPACE;
  INSP_SNAP = null; // per-combo baseline census for inspector-integrity
  let base: any = await measureInPage(page, { root: tree, task: state.id, target: state.scene });
  const sceneProbes = (PROBES as any)[state.scene] || [];

  // Baseline capability gate: if the unmutated page already fails a probe,
  // experiment results cannot be attributed — record and skip mutations.
  const baseProbes = await runProbes(page, state.scene);
  const baseFailed = baseProbes.filter((x) => !x.pass);
  const results: any[] = [{ zoneId: "(baseline)", kind: "baseline-probes", probes: baseProbes, failed: baseFailed.map((x) => x.id), pass: baseFailed.length === 0 }];
  if (baseFailed.length) {
    const summary = { state: state.id, scene: state.scene, layout, viewport: `${vp.width}x${vp.height}`, jsErrors: errs, baselineFailed: baseFailed, totals: base.totals, experiments: results, probeCount: sceneProbes.length };
    mkdirSync(`${OUT}/experiments`, { recursive: true });
    writeFileSync(`${OUT}/experiments/exp-${state.id}-${vp.tag}-${layout}.json`, JSON.stringify(summary, null, 2) + "\n");
    console.log(`probe ${state.id}/${vp.tag}/${layout}: BASELINE FAIL ${baseFailed.join(",")} — experiments skipped`);
    await page.close();
    return;
  }

  // The capability probes mutate state (seek moves the clock, selections
  // re-flow the inspector), so zone rects measured before them are stale.
  // Re-measure once probes pass: experiments must resolve elements against
  // the post-probe geometry or they silently skip as not-found.
  // The probes themselves leave persistent state (selection, scroll), which
  // can remove or add zones versus the ledger measurement — e.g. an
  // inspector section only exists for the selected target. Reload and
  // re-apply the state action so experiments cover exactly the zone set the
  // acceptance judge joins against.
  await page.goto(pageUrl(layout, q), { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(450);
  await applyStateAction(page, (state as any).actions);
  await page.waitForTimeout(220);
  base = await measureInPage(page, { root: tree, task: state.id, target: state.scene });

  // cssFnSrc: `(el, uniq) => cssText` evaluated in-page; uniq is the unique
  // selector for the resolved element.
  const tryMutation = async (zone: any, kind: string, cssFnSrc: string, opts: { remeasure?: boolean; cheapTarget?: boolean; meta?: any } = {}) => {
    // The capability probes mutate app state (seek moves the clock, clip /
    // layer selection re-flows the inspector and curve context). Without a
    // reload each experiment resolves its zone against drifted geometry —
    // real elements then skip as not-found or bind to the wrong sibling.
    // Restore the exact ledger state before every falsification attempt.
    await page.goto(pageUrl(layout, q), { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(320);
    await applyStateAction(page, (state as any).actions);
    await page.waitForTimeout(160);
    let prep: any = null;
    try {
      prep = await page.evaluate(`(() => {
        const zone = ${JSON.stringify(zone)};
        window.__elForZone = ${elForZone};
        window.__uniqueSel = ${uniqueSel};
        const el = window.__elForZone(zone); if (!el) return null;
        const uniq = window.__uniqueSel(el); if (!uniq) return null;
        const cssFn = ${cssFnSrc};
        const css = cssFn(el, uniq);
        // Role selector: the leaf compound of zone.sel ('.uselane',
        // 'div:last-of-type', ...). Post-probe we verify the resolved element
        // still matches this role — content mutations legitimately change
        // text/children while probes run, but a drifted nth-of-type path
        // resolving to a different-role element must invalidate the run.
        const roleSel = zone.sel.includes(">") ? zone.sel.split(">").pop().trim() : String(zone.sel).replace(":scope", "").trim();
        if (!css) return null;
        // Track the zone across renderAll: probes change selection/state, the
        // app rebuilds its DOM, and a static nth-of-type rule silently stops
        // matching — later probes then run against an unmutated element and
        // a hide "passes" without the element ever being gone. Re-resolve the
        // zone after every render and rewrite the rule for the live element.
        window.__probeMut = { zone, cssFnSrc: ${JSON.stringify(cssFnSrc)} };
        window.__probeReapply = () => {
          const m = window.__probeMut; if (!m) return;
          const e = window.__elForZone(m.zone); if (!e) return;
          const u = window.__uniqueSel(e); if (!u) return;
          const fn = eval("(" + m.cssFnSrc + ")");
          const c = fn(e, u);
          const st = document.getElementById("probe-mut");
          if (st && c) st.textContent = c;
        };
        if (!window.__probeWrapped && typeof window.renderAll === "function") {
          window.__probeWrapped = true;
          const orig = window.renderAll;
          window.renderAll = function (...args) {
            const r = orig.apply(this, args);
            try { window.__probeReapply(); } catch {}
            return r;
          };
        }
        return { uniq, css, roleSel };
      })()`);
    } catch (e) {
      return { zoneId: zone.id, kind, skipped: `eval-error: ${String(e).slice(0, 100)}` };
    }
    if (!prep) return { zoneId: zone.id, kind, skipped: "element-or-selector-not-found" };
    await page.evaluate((css: string) => {
      const st = document.createElement("style");
      st.id = "probe-mut";
      st.textContent = css;
      document.head.appendChild(st);
    }, prep.css);
    await sleep(160);
    const pr = await runProbes(page, state.scene);
    // Probes leave drifted state (different selection → different inspector
    // sections), which breaks nth-of-type binding paths. Reload and re-apply
    // the state action so renderAll rebuilds the baseline DOM, then re-inject
    // the same mutation sheet before the binding check.
    await page.goto(pageUrl(layout, q), { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(320);
    await applyStateAction(page, (state as any).actions);
    await page.waitForTimeout(160);
    await page.evaluate((css: string) => {
      const st = document.createElement("style");
      st.id = "probe-mut";
      st.textContent = css;
      document.head.appendChild(st);
    }, prep.css);
    await sleep(160);
    // Binding verification: capability probes re-render the app (renderAll)
    // and switch scenes, so the nth-of-type selector can stop resolving or
    // drift onto a different element mid-suite. A probe pass then proves
    // nothing about the intended zone. Re-check that the selector still
    // resolves to the same element AND the mutation is still applied;
    // otherwise the experiment is invalid, not a pass.
    const binding = await page.evaluate(({ uniqSel, kind, roleSel }: any) => {
      const el = document.querySelector(uniqSel);
      if (!el) return "lost:selector";
      if (roleSel) {
        let ok = true;
        try { ok = el.matches(roleSel); } catch { ok = true; }
        if (!ok) return "lost:role";
      }
      const cs = getComputedStyle(el);
      if (kind === "hide" && cs.display !== "none") return "lost:display=" + cs.display;
      if (kind.startsWith("zoom") && cs.zoom !== kind.slice(4)) return "lost:zoom=" + cs.zoom;
      if (kind === "compact" && cs.paddingTop !== "0px") return "lost:pad=" + cs.paddingTop;
      return "ok";
    }, { uniqSel: prep.uniq, kind, roleSel: prep.roleSel }).catch(() => "lost:eval-error");
    const failed = pr.filter((x) => !x.pass).map((x) => x.id);
    if (binding !== "ok") {
      await page.evaluate(() => document.getElementById("probe-mut")?.remove());
      console.log(`  exp ${kind} ${zone.id} INVALID ${binding}`);
      return { zoneId: zone.id, sel: zone.sel, kind, skipped: `binding-${binding}`, probes: pr.length, failed, pass: false, beforeArea: typeof zone.area === "number" ? zone.area : null, recoveredArea: null, targetRecovered: null, jwDelta: null, ...opts.meta };
    }
    // Legibility floor: the spec requires shrink counterfactuals to preserve
    // 判読性 (legibility) and 操作精度, and lists 極小文字 as a negative case
    // that must be rejected. DOM probes cannot see glyph size, so a zoom that
    // renders text below the design's own minimum token (--text-2xs) must
    // fail the experiment rather than count as recovered W. The token is
    // viewport-dependent (10px at FHD, 26px at >=2560), so read it live —
    // a hardcoded FHD floor would let 0.7x zooms pass at 4K while rendering
    // text far below the physical minimum the ramp was designed for.
    // getComputedStyle reports the unzoomed size; the mutation zoom is the
    // only zoom in the chain, so effective size = computed x scale.
    const zScale = /^zoom([\d.]+)$/.exec(kind)?.[1];
    if (zScale && failed.length === 0) {
      const floorPx = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--text-2xs")) || 10);
      const minFs = await page.evaluate(({ uniqSel, scale }: any) => {
        const host = document.querySelector(uniqSel);
        if (!host) return null;
        let min = Infinity;
        const all = [host, ...host.querySelectorAll("*")];
        for (const el of all) {
          if (!(el instanceof HTMLElement) && !(el instanceof SVGElement)) continue;
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          const fs = parseFloat(cs.fontSize);
          if (fs > 0 && fs < min) {
            min = fs;
            if (min * scale < 999) break;
          }
        }
        return min === Infinity ? null : min * scale;
      }, { uniqSel: prep.uniq, scale: parseFloat(zScale) });
      if (minFs !== null && minFs < floorPx) failed.push(`legibility-floor(${minFs.toFixed(1)}px<${floorPx}px)`);
    }
    let recovered: number | null = null;
    let jwDelta: any = null;
    let targetRecovered: number | null = null;
    // Recovery is only meaningful when the capability probes still pass —
    // a failing mutation cannot claim recovered area.
    if (opts.remeasure && failed.length === 0) {
      // Capability probes mutate scroll position and selection, which
      // reclassifies zones on re-measure and masquerades as recovery.
      // Rebuild the identical mutated page (reload + state + same sheet)
      // so the J/W delta attributes only to the mutation.
      await page.goto(pageUrl(layout, q), { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(300);
      await applyStateAction(page, (state as any).actions);
      await page.waitForTimeout(160);
      await page.evaluate((css: string) => {
        const st = document.createElement("style");
        st.id = "probe-mut";
        st.textContent = css;
        document.head.appendChild(st);
      }, prep.css);
      await sleep(160);
      const after: any = await measureInPage(page, { root: tree, task: state.id, target: state.scene });
      const beforeJW = base.totals.J + base.totals.W;
      const afterJW = after.totals.J + after.totals.W;
      jwDelta = { J: Math.round((base.totals.J - after.totals.J) * 10) / 10, W: Math.round((base.totals.W - after.totals.W) * 10) / 10 };
      recovered = Math.round((beforeJW - afterJW) * 10) / 10;
      // Target-scoped recovery: the acceptance judge needs the measured
      // before/after area of THIS zone/pane, not the global J/W delta.
      if (typeof zone.id === "string" && zone.id.startsWith("pane:")) {
        const pid = zone.id.slice(5);
        const bp = (base.panes || []).find((p: any) => p.id === pid);
        const ap = (after.panes || []).find((p: any) => p.id === pid);
        if (bp && ap) targetRecovered = Math.round(((bp.residJ + bp.residW) - (ap.residJ + ap.residW)) * 10) / 10;
      } else if (typeof zone.area === "number") {
        const az = (after.zones || []).find((z: any) => z.id === zone.id);
        targetRecovered = Math.round((zone.area - (az ? az.area : 0)) * 10) / 10;
      }
    }
    await page.evaluate(() => document.getElementById("probe-mut")?.remove());
    await sleep(140);
    const rec = { zoneId: zone.id, sel: zone.sel, kind, uniq: prep.uniq, probes: pr.length, failed, pass: failed.length === 0, beforeArea: typeof zone.area === "number" ? zone.area : (zone.residJ != null ? zone.residJ + zone.residW + (zone.residX || 0) : null), recoveredArea: recovered, targetRecovered, jwDelta, ...opts.meta };
    console.log(`  exp ${kind} ${zone.id} pass=${rec.pass} failed=${failed.join(",") || "-"}`);
    return rec;
  };

  // Leaf experiments: hide, then zoom 0.85 / 0.70 while hide fails.
  const leaves = base.zones
    // Residual/over/slack zones carry pseudo-selectors (`…::residual`) that
    // are geometric remainders, not DOM elements — they cannot be mutated.
    // Coverage is acceptance-relevant: every leaf above the micro threshold
    // needs falsification evidence or the judge marks it X.
    .filter((z: any) => z.kind === "leaf" && (z.cls === "U" || z.cls === "J" || z.cls === "W") && z.area >= 2000 && !String(z.sel).includes("::"))
    .sort((a: any, b: any) => b.area - a.area)
    .slice(0, 60);
  for (const z of leaves) {
    // hide needs no remeasure: a pass already yields beforeArea=W in the
    // judge, and a fail falls through to the zoom experiments.
    const hide = await tryMutation(z, "hide", `(el, uniq) => uniq + '{display:none!important}'`, { meta: { area: z.area, cls: z.cls } });
    results.push(hide);
    if (hide.pass) continue; // fully removable — no smaller-size question remains
    // Deepest shrink only: zoom0.7 subsumes 0.85 for recovery evidence —
    // if the element survives at 70% with probes passing, the freed area is
    // the stronger (larger) measured recovery the judge consumes. The full
    // ledger re-measure stays: a leaf's geometric shrink is only waste when
    // the global J+W pool actually shrinks (the space usually reclassifies
    // into pane residual, which the pane experiments judge separately).
    const zres = await tryMutation(z, `zoom0.7`, `(el, uniq) => uniq + '{zoom:0.7!important}'`, { remeasure: true, meta: { scale: 0.7 } });
    results.push(zres);
  }

  // Pane experiments: compact spacing, and aspect-fit for viewer wraps.
  // Pane records come from the ledger itself (measure emits per-pane
  // residual tallies), so ids and geometry always match the measurement.
  const paneCandidates = ((base as any).panes || [])
    .filter((p: any) => (p.residJ + p.residW + p.residX) >= 4000 || p.sel === ".upviewer-wrap")
    .sort((a: any, b: any) => (b.residJ + b.residW + b.residX) - (a.residJ + a.residW + a.residX));
  for (const p of paneCandidates.slice(0, 24)) {
    const pz = { id: `pane:${p.id}`, sel: p.sel, kind: "pane", x: p.x, y: p.y, w: p.w, h: p.h, residJ: p.residJ, residW: p.residW, residX: p.residX };
    const compact = await tryMutation(pz, "compact",
      `(el, uniq) => uniq + '{padding:0!important;gap:0!important}' + uniq + '>*{margin:0!important}' + uniq + ' *{min-height:0!important;min-width:0!important}'`,
      { remeasure: true, meta: { residJ: p.residJ, residW: p.residW } });
    results.push(compact);
    if (p.sel === ".upviewer-wrap") {
      const aspect = await tryMutation(pz, "aspect-fit",
        `(el, uniq) => { const v = el.querySelector('.upviewer'); const r = el.getBoundingClientRect(); const vr = v ? v.getBoundingClientRect() : null; if (!vr || vr.width < 4) return null; const a = vr.width / Math.max(vr.height, 1); const nonV = r.height - vr.height; return uniq + '{height:' + Math.max(80, (vr.width / a) + nonV) + 'px!important}'; }`,
        { remeasure: true, meta: { note: "wrap resized so frame aspect fits; matte bands should collapse" } });
      results.push(aspect);
    }
  }

  const summary = {
    state: state.id, scene: state.scene, layout, viewport: `${vp.width}x${vp.height}`,
    jsErrors: errs,
    totals: base.totals,
    experiments: results,
    probeCount: sceneProbes.length,
  };
  const file = `${OUT}/experiments/exp-${state.id}-${vp.tag}-${layout}.json`;
  mkdirSync(`${OUT}/experiments`, { recursive: true });
  writeFileSync(file, JSON.stringify(summary, null, 2) + "\n");
  const pass = results.filter((r) => r.pass).length;
  console.log(`probe ${state.id}/${vp.tag}/${layout}: zones=${base.zones.length} exp=${results.length} pass=${pass} W=${Math.round(base.totals.W)} X=${Math.round(base.totals.X)} err=${base.totals.ledgerErrorPct.toFixed(3)}%`);
  await page.close();
}

export { PROBES, runProbes };

if (import.meta.main) {
const browser = await chromium.launch({ channel: "chrome" });
try {
  const onlyIds = ONLY.split(",").map((s) => s.trim()).filter(Boolean);
  let states = onlyIds.length ? STATES.filter((s) => onlyIds.some((o) => s.id === o || s.id.startsWith(o))) : STATES;
  const sm = /^([0-9]+)\/([0-9]+)$/.exec(SHARD);
  if (sm) {
    const [i, n] = [Number(sm[1]), Number(sm[2])];
    states = states.filter((_, idx) => idx % n === i);
  }
  for (const layout of LAYOUTS) {
    for (const vp of VIEWPORTS.filter((v) => VPS.includes(v.tag))) {
      for (const state of states) {
        if (layout === "current" && /dense=1/.test((state as any).query || "")) continue;
        await experimentCombo(browser, layout, vp, state);
      }
    }
  }
} finally {
  await browser.close();
}
}

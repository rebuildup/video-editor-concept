import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

// T05 R-pass evidence probe: captures the adopted surfaces at 1600x900 and
// measures the R01a-R07a + R03b/R03c/R04b/R04c/R05a/R08 contract on the live DOM.
// PNG frames go to the scratch dir passed as argv[3]; r-measurements.json
// is written to the verification dir passed as argv[4].
// See scripts/mockups/r-evidence.sh.
//
// Usage: bun scripts/mockups/r-evidence.mts <base-url> <png-dir> <out-dir>

// Bindings injected by the mockup pages' inline scripts (classic scripts
// share the global lexical scope with page.evaluate callbacks).
declare const PROJECT_ITEMS: { name: string; duration?: string; spec?: string }[];
declare const durItemFps: (it: { spec?: string }) => number;
declare const durTrail: (it: { duration?: string; spec?: string }) => string;

const [base, pngDir, outDir] = process.argv.slice(2);
if (!base || !pngDir || !outDir) {
  console.error("usage: bun r-evidence.mts <base-url> <png-dir> <out-dir>");
  process.exit(1);
}

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
page.setDefaultNavigationTimeout(120000);

const shots: [string, string][] = [
  ["current-composite", "app.html?variant=current"],
  ["current-composite-disclosure", "app.html?variant=current&pinfo=1"],
  ["current-animate", "app.html?variant=current&stage=animate"],
  ["current-finish", "app.html?variant=current&stage=finish"],
  ["canvas-composite", "app.html?variant=canvas"],
  ["dockwin-composite", "app.html?variant=dockwin"],
  ["catalog-current", "system.html?variant=current"],
];
for (const [name, url] of shots) {
  await page.goto(`${base}/${url}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(pngDir, `${name}.png`), timeout: 120000 });
}

/* detail crops at element size */
await page.goto(`${base}/app.html?variant=current`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(500);
const insp = page.locator(".ec, .panel.ec, .inspector").first();
if (await insp.count()) await insp.screenshot({ path: join(pngDir, "detail-inspector.png"), timeout: 120000 });
const proj = page.locator(".project-panel").first();
if (await proj.count()) await proj.screenshot({ path: join(pngDir, "detail-project.png"), timeout: 120000 });
const tl = page.locator(".tl").first();
if (await tl.count()) await tl.screenshot({ path: join(pngDir, "detail-timeline.png"), timeout: 120000 });

/* ---- composite stage measurements (R02a/R03a/R03b/R04a/R04b/R04c/R05a/R06a) ---- */
const comp = await page.evaluate(() => {
  const q = (s: string) => document.querySelector(s);
  const qa = (s: string) => [...document.querySelectorAll(s)];
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const rangeRect = (el: Element | null) => {
    if (!el) return null;
    const r = document.createRange();
    r.selectNodeContents(el);
    const b = r.getBoundingClientRect();
    r.detach();
    return b;
  };

  /* R02a: selected surfaces must have no decorative frame.
     border, outline, inset ring and ::before content are all checked. */
  const selTargets = qa(
    ".layer-bar.selected, .tl-row.selected .head, .li.selected, .ti.selected, .tr.selected, .footage.selected, .gc.sel"
  );
  const selFrame = selTargets.map(el => {
    const cs = getComputedStyle(el);
    const before = getComputedStyle(el, "::before");
    const ring = /inset/.test(cs.boxShadow) ? cs.boxShadow : "none";
    return {
      sel: el.className.toString().slice(0, 60),
      borderColor: cs.borderColor, borderW: cs.borderTopWidth,
      outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`,
      boxShadow: ring, beforeContent: before.content,
    };
  });

  /* R03a/R03b: inspector prop groups — value slot trailing edges,
     numeric-string Range rects, unit/aux positions and the resting
     affordance face per row. .p-value.pv-vec is display:contents in
     .pg-rows, so vec slots are measured per .pv-v cell.
     Empty groups are a fail, not a pass. */
  const ec = q(".panel.ec") || document;
  const groups = [...ec.querySelectorAll(".pg-rows, .prop-row-block:not(:has(.pg-rows))")]
    .filter(g => g.querySelector(".p-value"));

  /* numeric text Range for one value element: .pv-e / .pv-vn / first
     text node. Returns {left,right} or null. */
  const numRange = (scope: Element) => {
    const ed = scope.querySelector(".pv-e, .pv-vn");
    if (ed) { const b = rangeRect(ed); return b && { left: r1(b.left), right: r1(b.right) }; }
    for (const n of scope.childNodes) {
      if (n.nodeType === 3 && n.textContent.trim()) {
        const r = document.createRange(); r.selectNodeContents(n);
        const b = r.getBoundingClientRect(); r.detach();
        return b.width ? { left: r1(b.left), right: r1(b.right) } : null;
      }
    }
    return null;
  };

  const measureRow = (prop: Element) => {
    const label = prop.querySelector(":scope > .p-label")?.textContent?.trim()
      || prop.querySelector(".p-label")?.textContent?.trim() || "";
    const pv = prop.querySelector(":scope > .p-value") || prop.querySelector(".p-value");
    if (!pv) return null;
    const isVec = pv.classList.contains("pv-vec");
    const cells = isVec ? [...pv.querySelectorAll(".pv-v")] : [pv as Element];
    const editable = pv.classList.contains("editable")
      || !!pv.querySelector(".pv-vn[contenteditable], .pv-e[contenteditable]");
    const readOnly = pv.classList.contains("pv-read");
    const cellInfos = cells.map(c => {
      const b = c.getBoundingClientRect();
      const cs = getComputedStyle(c);
      const nums = numRange(c);
      const unit = c.querySelector(".pv-unit");
      const ub = unit ? unit.getBoundingClientRect() : null;
      const aux = [...c.querySelectorAll(".pv-link, .eyedrop, .pslider")]
        .map(a => { const ab = a.getBoundingClientRect();
          return { l: r1(ab.left), r: r1(ab.right), t: r1(ab.top), b: r1(ab.bottom) }; });
      /* R03c: unit and aux are independent slots — record both edges of
         the unit slot and whether it actually overlaps any aux ink. */
      const unitRect = ub && ub.width ? { l: r1(ub.left), r: r1(ub.right), t: r1(ub.top), b: r1(ub.bottom) } : null;
      const unitAuxOverlap = !!(unitRect && aux.some(a =>
        a.l < unitRect.r && a.r > unitRect.l && a.t < unitRect.b && a.b > unitRect.t));
      return {
        ax: c.getAttribute("data-ax") || null,
        left: r1(b.left), right: r1(b.right),
        faceBg: cs.backgroundColor,
        num: nums,
        unit: unitRect,
        aux,
        unitAuxOverlap,
      };
    });
    const slotRight = Math.max(...cellInfos.map(c => c.right));
    /* container face: outside .pg-rows a .pv-vec keeps its box and
       .p-value.editable paints the whole field; inside .pg-rows the
       container is display:contents (computed bg still resolves, so
       the display check is required to avoid a false pass). */
    const pvCs = getComputedStyle(pv);
    const containerBg = pvCs.display === "contents" ? "rgba(0, 0, 0, 0)" : pvCs.backgroundColor;
    return {
      label, kind: isVec ? "vec" : "scalar", editable, readOnly,
      numeric: pv.classList.contains("pv-num"),
      slotRight: r1(slotRight), containerBg,
      cells: cellInfos,
    };
  };

  const propGroups = groups.map(g => {
    const rows = [...g.querySelectorAll(".prop")].map(measureRow).filter(Boolean);
    const rights = rows.map(r => r.slotRight);
    /* R03c numeric anchors: the anchor is the right edge of the
       numeric glyphs themselves — never digits+unit combined. Only
       pv-num cells enter a bucket; choice/text/color/read rows have
       no numeric slot and must not dilute the comparison. Within one
       group, X cells compare with X, Y with Y, scalars with scalars,
       regardless of unit presence, link state, digit count or sign. */
    const anchorBuckets: Record<string, number[]> = {};
    let unitAuxConflicts = 0;
    for (const r of rows) for (const c of r.cells) {
      if (c.unitAuxOverlap) unitAuxConflicts++;
      if (!r.numeric || !c.num) continue;
      if (!Number.isFinite(c.num.right)) continue;
      const key = c.ax || "scalar";
      (anchorBuckets[key] ||= []).push(c.num.right);
    }
    const anchorSpreads = Object.fromEntries(Object.entries(anchorBuckets)
      .map(([k, xs]) => [k, xs.length > 1 ? r1(Math.max(...xs) - Math.min(...xs)) : 0]));
    return {
      label: (g.querySelector(".p-label")?.textContent || g.className).slice(0, 30),
      count: rows.length,
      rights: [...new Set(rights.map(r1))],
      anchorSpreads,
      unitAuxConflicts,
      rows,
    };
  }).filter(g => g.count > 0);
  const allRights = propGroups.flatMap(g => g.rights);
  const propTrailSpread = allRights.length ? r1(Math.max(...allRights) - Math.min(...allRights)) : null;
  /* affordance: editable numeric values must carry the sunken value
     face; read-only / static values must not. bg-sunken computes as
     color(srgb …), so "has a face" is tested by alpha, not by an
     exact color string. A mismatch is recorded, never silently passed. */
  const hasFace = (bg: string) =>
    !(bg === "transparent" || bg === "rgba(0, 0, 0, 0)"
      || /,\s*0\)$/.test(bg) || /\/\s*0\s*\)$/.test(bg));
  const affordance = propGroups.flatMap(g => g.rows.flatMap(r =>
    r.cells.map(c => {
      const cellFace = hasFace(c.faceBg) || (r.kind === "vec" && hasFace(r.containerBg));
      return {
        row: `${g.label}/${r.label}${c.ax ? `/${c.ax}` : ""}`,
        editable: r.editable, readOnly: r.readOnly,
        faceBg: c.faceBg,
        ok: r.editable ? cellFace : !cellFace,
      };
    })));
  const affordanceBad = affordance.filter(a => !a.ok);

  /* R04b: rendered trail durations must match the source duration
     semantics. durTrail/durToSec are the same functions the rows use;
     expected strings below are the independent oracle for the
     fixtures and edge cases (non-zero frames, minute/hour bounds,
     multiple fps). */
  const durRows = qa(".project-panel .footage.media.flat").map(r => {
    const name = r.querySelector(".fname")?.textContent || "";
    const trail = r.querySelector(".ftrail")?.textContent || "";
    const item = (PROJECT_ITEMS as any[]).find(it => it.name === name);
    return { name, trail, duration: item?.duration ?? null, fps: item ? durItemFps(item) : null };
  });
  const durWant: Record<string, string> = {
    "hero_001.mov": "2:14", "interview_a.mov": "18:42", "broll_042.mov": "58s",
    "ambient_loop.mp3": "10:00", "Title_Sequence": "4s",
    "Lower_Third": "3s", "Social_Cut": "6s",
  };
  const durEdgeCases: [string, string, string][] = [
    /* [duration, spec fps suffix, expected trail] */
    ["0:00:04:15", "24 fps", "4.6s"],   // non-zero frames @24fps
    ["0:00:00:12", "30 fps", "0.4s"],   // sub-second
    ["0:01:30:00", "30 fps", "1:30"],   // minute boundary
    ["1:00:00:00", "29.97 fps", "1:00:00"], // hour boundary, non-integer fps
    ["00:45:30", "", "45:30"],         // media h:mm:ss
    ["1:02:03:04", "25 fps", "1:02:03"],// hour + non-zero frames @25fps
  ];
  const durEdge = durEdgeCases.map(([d, fpsSpec, want]) => {
    const it = { duration: d, spec: `1920×1080 · ${fpsSpec} · x`, kind: "comp" };
    const got = durTrail(it as any);
    return { duration: d, fpsSpec, want, got, ok: got === want };
  });

  /* R04c: project name clipping measured by Range rect against the
     element box — a 1px scroll/client rounding difference is not an
     exemption. */
  const projRows = qa(".project-panel .footage.media.flat").map(r => {
    const f = r.querySelector(".fname");
    const rr = rangeRect(f);
    const er = f ? f.getBoundingClientRect() : null;
    const over = rr && er ? r1(rr.right - er.right) : null;
    return {
      name: f?.textContent || null,
      scroll: f ? f.scrollWidth : 0,
      client: f ? f.clientWidth : 0,
      rangeOver: over,
      truncated: over != null ? over > 0.5 : null,
      fullTextPath: !!f?.getAttribute("title"),
    };
  });

  /* R06a: timeline rows must not be masked; last row reachable */
  const rows = q(".tl-rows");
  const tlMask = rows ? getComputedStyle(rows).maskImage : null;
  let tlLast = null;
  if (rows) {
    rows.scrollTop = rows.scrollHeight;
    const last = rows.querySelector(".tl-row:last-child, .tl-track:last-child") || rows.lastElementChild;
    const rr = rows.getBoundingClientRect();
    const lr = last ? last.getBoundingClientRect() : null;
    tlLast = {
      scrollTop: rows.scrollTop, scrollH: rows.scrollHeight, clientH: rows.clientHeight,
      lastRowBottomInView: lr ? r1(lr.bottom - rr.top) <= rr.height + 1 : null,
      lastRowVisibleH: lr ? r1(Math.min(lr.bottom, rr.bottom) - Math.max(lr.top, rr.top)) : null,
    };
  }

  /* vecCells / unitRights / linkRects kept for continuity with the
     R03a baseline (column edges + aux positions across all cells). */
  const vecCells = [...ec.querySelectorAll(".pv-v")].map(e => {
    const b = e.getBoundingClientRect();
    return { ax: e.getAttribute("data-ax"), left: r1(b.left), right: r1(b.right) };
  });
  const unitRights = [...ec.querySelectorAll(".pv-unit")]
    .map(e => r1(e.getBoundingClientRect().right));
  const linkRects = [...ec.querySelectorAll(".pv-link")]
    .map(e => { const b = e.getBoundingClientRect();
      return { left: r1(b.left), right: r1(b.right) }; });

  return {
    headW: getComputedStyle(q(".tl-head")!).width,
    opsCount: qa(".tl-row .head .ops .opcol").length,
    opsPerRow: qa(".tl-row .head .ops .opcol").length / Math.max(1, qa(".tl-row").length),
    xops: qa(".tl-row .head .xops").length,
    iods: qa(".tl-row .head .iods").length,
    colhead: qa(".tl-colhead").length,
    tickLabels: qa(".tl-ticks .tick.major span").map(e => e.textContent),
    flatRows: qa(".footage.media.flat").length,
    fmetaRows: qa(".footage.media .fmeta").length,
    selFrame,
    propGroups, propTrailSpread, affordance, affordanceBad,
    vecCells, unitRights, linkRects,
    durRows, durWant, durEdge,
    projRows,
    tlMask, tlLast,
    ecState: q(".ec-state")?.textContent || null,
    statusEC: /EC \d+ Closed/.test(q(".statusbar")?.textContent || ""),
    tcEditable: q(".viewer .tc")?.getAttribute("contenteditable") || null,
  };
});

/* R05a: the viewer timecode is the precise-time primary home. Type a
   frame-quantized timecode into .tc, commit via blur, and verify the
   URL/playhead/statusbar/viewer all reflect the same instant. */
await page.goto(`${base}/app.html?variant=current`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(500);
let tcSync: Record<string, unknown> | null = null;
const tcEl = await page.$(".viewer .tc[contenteditable]");
if (tcEl) {
  await page.evaluate(() => {
    const el = document.querySelector(".viewer .tc") as HTMLElement;
    el.textContent = "0:00:02:15";
    el.dispatchEvent(new Event("blur"));
  });
  await page.waitForLoadState("load");
  await page.waitForTimeout(500);
  tcSync = await page.evaluate(() => {
    const q = (s: string) => document.querySelector(s);
    const ph = q(".tl .playhead, .playhead") as HTMLElement | null;
    return {
      input: "0:00:02:15",
      urlT: new URLSearchParams(location.search).get("t"),
      viewerTc: q(".viewer .tc")?.textContent || null,
      statusTc: q(".statusbar .num")?.textContent || null,
      playheadLeft: ph?.style.left || null,
    };
  });
}
(comp as Record<string, unknown>).tcSync = tcSync;

/* ---- animate stage measurements (R07a) ---- */
await page.goto(`${base}/app.html?variant=current&stage=animate`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(600);
const anim = await page.evaluate(() => {
  const qa = (s: string) => [...document.querySelectorAll(s)];
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const chans = qa(".g-channels .gc");
  const rows = chans.map(el => {
    const dot = el.querySelector(".gc-dot");
    const name = el.querySelector(".gc-name");
    const val = el.querySelector(".gc-val");
    return {
      name: name?.textContent?.trim(),
      dotLeft: dot ? r1(dot.getBoundingClientRect().left) : null,
      nameLeft: name ? r1(name.getBoundingClientRect().left) : null,
      valRight: val ? r1(val.getBoundingClientRect().right) : null,
      nameW: name ? r1(name.getBoundingClientRect().width) : null,
      valW: val ? r1(val.getBoundingClientRect().width) : null,
    };
  });
  const uniq = (xs: (number | null)[]) => [...new Set(xs.filter(x => x != null))];
  return {
    channelCount: rows.length,
    channels: rows,
    nameLefts: uniq(rows.map(r => r.nameLeft)),
    valRights: uniq(rows.map(r => r.valRight)),
    nameLeftSpread: rows.length ? Math.max(...rows.map(r => r.nameLeft ?? 0)) - Math.min(...rows.map(r => r.nameLeft ?? 0)) : null,
    valRightSpread: rows.length ? Math.max(...rows.map(r => r.valRight ?? 0)) - Math.min(...rows.map(r => r.valRight ?? 0)) : null,
    dotLefts: uniq(rows.map(r => r.dotLeft)),
  };
});

/* ---- finish stage measurements (R08) ----
   All four scopes must be laid out side by side inside the adopted
   shell: count, plot rects, viewport containment, pairwise overlap
   and clipping are measured — an isolated scope or a scope pushed
   out of the visible area is a fail, not a pass. */
await page.goto(`${base}/app.html?variant=current&stage=finish`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(600);
const finish = await page.evaluate(() => {
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const vw = innerWidth, vh = innerHeight;
  const scopes = [...document.querySelectorAll(".scope")].map(s => {
    const r = s.getBoundingClientRect();
    const plot = s.querySelector(".scope-plot")?.getBoundingClientRect();
    const svg = s.querySelector(".scope-plot svg")?.getBoundingClientRect();
    return {
      cap: s.querySelector(".scope-cap")?.textContent?.trim().slice(0, 24) || null,
      rect: { l: r1(r.left), t: r1(r.top), r: r1(r.right), b: r1(r.bottom) },
      plot: plot ? { l: r1(plot.left), t: r1(plot.top), r: r1(plot.right), b: r1(plot.bottom),
        w: r1(plot.width), h: r1(plot.height) } : null,
      svgBox: svg ? { w: r1(svg.width), h: r1(svg.height) } : null,
      inViewport: r.left >= 0 && r.top >= 0 && r.right <= vw + 0.5 && r.bottom <= vh + 0.5,
    };
  });
  const plots = scopes.map(s => s.plot).filter(Boolean) as { l: number; t: number; r: number; b: number }[];
  const overlaps: string[] = [];
  for (let i = 0; i < plots.length; i++) for (let j = i + 1; j < plots.length; j++) {
    const a = plots[i], b = plots[j];
    if (a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t)
      overlaps.push(`scope${i}~scope${j}`);
  }
  const row = document.querySelector(".scope")?.parentElement?.getBoundingClientRect();
  return {
    scopeCount: scopes.length,
    scopes,
    pairwisePlotOverlaps: overlaps,
    rowOverflowX: row ? r1(Math.max(...scopes.map(s => s.rect.r)) - row.right) : null,
    allInViewport: scopes.every(s => s.inViewport),
    minPlotArea: plots.length ? Math.min(...plots.map(p => p.w * p.h)) : 0,
    viewport: { w: vw, h: vh },
  };
});

const m = { composite: comp, animate: anim, finish };
writeFileSync(join(outDir, "r-measurements.json"), JSON.stringify(m, null, 2));
console.log(JSON.stringify(m, null, 1));
await browser.close();

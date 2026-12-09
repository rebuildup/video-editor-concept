import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

// T05 R-pass evidence probe: captures the adopted surfaces at 1600x900 and
// measures the R01a-R07a contract on the live DOM. PNG frames go to the
// scratch dir passed as argv[3]; r-measurements.json is written to the
// verification dir passed as argv[4]. See scripts/mockups/r-evidence.sh.
//
// Usage: bun scripts/mockups/r-evidence.mts <base-url> <png-dir> <out-dir>

const [base, pngDir, outDir] = process.argv.slice(2);
if (!base || !pngDir || !outDir) {
  console.error("usage: bun r-evidence.mts <base-url> <png-dir> <out-dir>");
  process.exit(1);
}

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });

const shots: [string, string][] = [
  ["current-composite", "app.html?variant=current"],
  ["current-composite-disclosure", "app.html?variant=current&pinfo=1"],
  ["current-animate", "app.html?variant=current&stage=animate"],
  ["canvas-composite", "app.html?variant=canvas"],
  ["dockwin-composite", "app.html?variant=dockwin"],
  ["catalog-current", "system.html?variant=current"],
];
for (const [name, url] of shots) {
  await page.goto(`${base}/${url}`, { waitUntil: "load" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(pngDir, `${name}.png`) });
}

/* detail crops at element size */
await page.goto(`${base}/app.html?variant=current`, { waitUntil: "load" });
await page.waitForTimeout(500);
const insp = page.locator(".ec, .panel.ec, .inspector").first();
if (await insp.count()) await insp.screenshot({ path: join(pngDir, "detail-inspector.png") });
const proj = page.locator(".project-panel").first();
if (await proj.count()) await proj.screenshot({ path: join(pngDir, "detail-project.png") });
const tl = page.locator(".tl").first();
if (await tl.count()) await tl.screenshot({ path: join(pngDir, "detail-timeline.png") });

/* ---- composite stage measurements (R02a/R03a/R04a/R06a) ---- */
const comp = await page.evaluate(() => {
  const q = (s: string) => document.querySelector(s);
  const qa = (s: string) => [...document.querySelectorAll(s)];
  const r1 = (n: number) => Math.round(n * 10) / 10;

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

  /* R03a: inspector prop groups — value right edges per group.
     .p-value.pv-vec is display:contents, so the measurable value
     region is its .pv-v/.pv-e/.pv-unit/.pv-link descendants.
     Empty groups are a fail, not a pass. */
  const ec = q(".panel.ec") || document;
  const groups = [...ec.querySelectorAll(".pg-rows, .prop-row-block:not(:has(.pg-rows))")]
    .filter(g => g.querySelector(".p-value"));
  /* The value slot right edge is the .p-value box; pv-vec is
     display:contents so its slot edge is the Y cell's right edge. */
  const rowValueRight = (prop: Element) => {
    const pv = prop.querySelector(":scope > .p-value");
    if (pv) {
      const b = pv.getBoundingClientRect();
      if (b.width > 0) return b.right;
    }
    const ys = [...prop.querySelectorAll(".pv-v")]
      .map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
    return ys.length ? Math.max(...ys.map(b => b.right)) : null;
  };
  const propGroups = groups.map(g => {
    const rows = [...g.querySelectorAll(".prop")];
    const vals = rows.map(rowValueRight).filter((x): x is number => x != null)
      .map(r1);
    return { label: (g.querySelector(".p-label")?.textContent || g.className).slice(0, 30),
      count: vals.length, rights: [...new Set(vals)] };
  }).filter(g => g.count > 0);
  const allRights = propGroups.flatMap(g => g.rights);
  const propTrailSpread = allRights.length ? r1(Math.max(...allRights) - Math.min(...allRights)) : null;
  /* vec X/Y column edges + scalar unit/link positions (R03a baseline) */
  const vecCells = [...ec.querySelectorAll(".pv-v")].map(e => {
    const b = e.getBoundingClientRect();
    return { ax: e.getAttribute("data-ax"), left: r1(b.left), right: r1(b.right) };
  });
  const unitRights = [...ec.querySelectorAll(".pv-unit")]
    .map(e => r1(e.getBoundingClientRect().right));
  const linkRects = [...ec.querySelectorAll(".pv-link")]
    .map(e => { const b = e.getBoundingClientRect();
      return { left: r1(b.left), right: r1(b.right) }; });

  /* R04a: project list name truncation at the 232px rail */
  const projRows = qa(".project-panel .footage.media.flat").map(r => {
    const f = r.querySelector(".fname");
    return {
      name: f?.textContent || null,
      scroll: f ? f.scrollWidth : 0,
      client: f ? f.clientWidth : 0,
      truncated: f ? f.scrollWidth > f.clientWidth + 1 : null,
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
    propGroups, propTrailSpread,
    vecCells, unitRights, linkRects,
    projRows,
    tlMask, tlLast,
    ecState: q(".ec-state")?.textContent || null,
    statusEC: /EC \d+ Closed/.test(q(".statusbar")?.textContent || ""),
    tcEditable: q(".viewer .tc")?.getAttribute("contenteditable") || null,
  };
});

/* ---- animate stage measurements (R07a) ---- */
await page.goto(`${base}/app.html?variant=current&stage=animate`, { waitUntil: "load" });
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

const m = { composite: comp, animate: anim };
writeFileSync(join(outDir, "r-measurements.json"), JSON.stringify(m, null, 2));
console.log(JSON.stringify(m, null, 1));
await browser.close();

#!/usr/bin/env bun
/**
 * DOM geometry gate for the mockups.
 *
 * Verifies the structural contracts in docs/concept/design-system.md §5.4
 * against the real rendered DOM. These are the failures that a visual
 * review catches late and expensively: a ruler whose ticks are not evenly
 * spaced, a value column that drifts between rows, a tab that wraps.
 *
 * This gate proves the *contract*, never the visual quality. A passing
 * geometry check is a precondition for visual review, not a substitute.
 *
 * Usage:
 *   bun scripts/quality/geometry-check.mts [--port 8471] [--root mockups]
 */

import { chromium } from "playwright";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const PORT = opt("port", "8471");
const ROOT = opt("root", "mockups");
const VARIANT = opt("variant", "");
const BASE = `http://localhost:${PORT}`;
/* §1.16 の視覚言語は current だけに適用される。旧 variant は
   §1.15 時点の構造を再現するため、契約も variant で分岐する */
const V3 = VARIANT === "" || VARIANT === "current";

type Failure = { stage: string; rule: string; detail: string };
const failures: Failure[] = [];
const facts: Record<string, unknown> = {};

const fail = (stage: string, rule: string, detail: string) =>
  failures.push({ stage, rule, detail });

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });

for (const stage of ["composite", "animate", "finish", "review"]) {
  await page.goto(`${BASE}/app.html?stage=${stage}${VARIANT ? `&variant=${VARIANT}` : ""}`, { waitUntil: "load" });
  await page.waitForTimeout(300);

  const m = await page.evaluate(() => {
    const box = (el: Element | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
    };
    const rows = (sel: string) =>
      [...document.querySelectorAll(sel)].map((el) => ({
        ...(box(el)!),
        name: el.querySelector(".lname")?.textContent?.trim() ?? null,
      }));

    const head = rows(".tl-head .tl-row");
    const track = rows(".tl-rows .tl-row");
    /* bars belong to layer rows only; sub-rows (group/property/keyframe)
       have no bar. Pair each bar with its own row, not by list index. */
    const bars = [...document.querySelectorAll(".tl-rows .layer-bar")].map((el) => {
      const row = el.closest(".tl-row");
      const rr = row?.getBoundingClientRect();
      return {
        ...(box(el)!),
        kind: el.className.replace("layer-bar ", ""),
        row: rr ? { y: +rr.y.toFixed(2), h: +rr.height.toFixed(2) } : null,
      };
    });

    /* ruler: x of every major tick, and the label it carries */
    const ruler = [...document.querySelectorAll(".tl-ticks .tick")].map((el) => {
      const r = el.getBoundingClientRect();
      return { x: +r.x.toFixed(2), major: el.classList.contains("major"), label: el.querySelector("span")?.textContent ?? null };
    });

    /* property rows: the trailing edge of every value cell, grouped by
       owning panel. §1.16 では値幅は内容なりで、揃うのは右端である */
    const props = [...document.querySelectorAll(".prop")].map((el) => {
      const v = el.querySelector(".p-value");
      const label = el.querySelector(".p-label");
      const panel = el.closest(".panel, .right, .center");
      return {
        panel: panel ? (panel.querySelector(".tabstrip .tab.active")?.textContent?.trim()
          ?? panel.querySelector(".panel-head .title")?.textContent?.trim()
          ?? panel.className) : "?",
        label: label?.textContent?.trim() ?? null,
        labelBox: box(label),
        value: v ? box(v) : null,
        affix: el.querySelector(".p-stopwatch") ? box(el.querySelector(".p-stopwatch")) : null,
      };
    });

    const strips = [...document.querySelectorAll(".tabstrip")].map((strip) => ({
      /* 同じ列の strip をまとめる。列の id は右カラムのように祖先で決まる */
      column: strip.closest(".right, .left, .center")?.className ?? "",
      labels: [...strip.querySelectorAll(".tab")].map((el) => el.textContent?.trim() ?? ""),
    }));
    const tabs = [...document.querySelectorAll(".tabstrip")].flatMap((strip) =>
      [...strip.querySelectorAll(".tab")].map((el) => ({
        text: el.textContent?.trim() ?? "",
        ...(box(el)!),
        scrollH: el.scrollHeight,
        clientH: el.clientHeight,
        wraps: el.scrollWidth > el.clientWidth + 1,
      })),
    );

    /* panel bodies: the horizontal padding each one declares */
    const bodies = [...document.querySelectorAll(".panel-body")].map((el) => {
      const cs = getComputedStyle(el);
      return { padLeft: cs.paddingLeft, padRight: cs.paddingRight };
    });

    return {
      head, track, bars, ruler, props, tabs, bodies, strips,
      doc: { scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight },
      graph: box(document.querySelector(".graph")),
      /* the ruler playhead and the graph playhead must be the same instant,
         so they must land on the same x */
      rulerPlayhead: box(document.querySelector(".tl-ticks .playhead")),
      graphPlayhead: box(document.querySelector(".g-plot .playhead")),
      graphAxis: {
        hasTarget: !!document.querySelector(".g-target"),
        hasValueAxis: !!document.querySelector(".g-axis-y"),
        hasTimeAxis: !!document.querySelector(".g-axis-x"),
        valueTicks: document.querySelectorAll(".g-val-tick").length,
        timeTicks: document.querySelectorAll(".g-time-tick").length,
      },
      waveform: document.querySelectorAll(".layer-bar.audio svg").length,
      /* scopes must carry their own axes and units */
      scopes: [...document.querySelectorAll(".scope")].map((el) => ({
        caption: el.querySelector(".scope-cap")?.textContent?.trim() ?? null,
        hasAxis: !!el.querySelector(".scope-axis, .scope-ire, .scope-unit, .scope-legend"),
      })),
      /* every property row must have exactly three cells: affix | label | value.
         A row missing the affix cell pushes its label into the 16px column and
         the label is silently truncated. */
      propRows: [...document.querySelectorAll(".prop")].map((el) => {
        const kids = [...el.children].map((c) => c.className);
        const label = el.querySelector(".p-label");
        return {
          kids,
          labelText: label?.textContent?.trim() ?? "",
          labelW: label ? +label.getBoundingClientRect().width.toFixed(1) : 0,
          labelScroll: label ? label.scrollWidth : 0,
        };
      }),
      /* §1.16 selection surface: 選択対象は面+輪郭で示し、
         左端ライン(::before bar)を既定表現にしない */
      selSurfaces: [...document.querySelectorAll(
        ".li.selected, .ti.selected, .tr.selected, .footage.selected, .tl-row.selected .head")]
        .map((el) => ({
          cls: el.className,
          before: getComputedStyle(el, "::before").content,
          ring: getComputedStyle(el).boxShadow,
        })),
      /* §1.16 tabs: active は丸みのある選択面。下線 accent は使わない */
      activeTabs: [...document.querySelectorAll(".tabstrip .tab.active")]
        .map((el) => ({
          radius: getComputedStyle(el).borderTopLeftRadius,
          shadow: getComputedStyle(el).boxShadow,
        })),
      /* §1.16 inspector: 値セルは枠を持たない。編集可能な値だけが
         hover/focus で操作面を持つ */
      valueChrome: [...document.querySelectorAll(".prop .p-value")].slice(0, 20)
        .map((el) => ({
          border: getComputedStyle(el).borderTopWidth,
          bg: getComputedStyle(el).backgroundColor,
        })),
      /* the viewer timecode must not sit inside the comp artwork */
      tcInsideFrame: (() => {
        const tc = document.querySelector(".viewer .tc");
        const fr = document.querySelector(".viewer .frame");
        if (!tc || !fr) return false;
        const a = tc.getBoundingClientRect(), b = fr.getBoundingClientRect();
        return a.x < b.right && a.right > b.x && a.y < b.bottom && a.y + a.height > b.y;
      })(),
      /* selection must name one object, and it must be the highlighted one */
      selectedNames: [...document.querySelectorAll(".ti.selected .fname, .li.selected .fname, .tl-row.selected .lname")]
        .map((el) => el.textContent?.trim() ?? ""),
      statusSelection: document.querySelector(".statusbar span:last-child")?.textContent?.trim() ?? null,
      frame: box(document.querySelector(".viewer .frame")),
      checker: document.querySelectorAll(".viewer .checker").length,
    };
  });

  facts[stage] = m;

  /* --- rule: page fits the viewport (no accidental overflow) --- */
  if (m.doc.scrollW > 1600 || m.doc.scrollH > 900)
    fail(stage, "viewport-fit", `document scroll ${m.doc.scrollW}x${m.doc.scrollH} exceeds 1600x900`);

  /* --- rule: timeline head and track rows align 1:1 --- */
  if (m.head.length !== m.track.length)
    fail(stage, "timeline-rows", `head has ${m.head.length} rows, track has ${m.track.length}`);
  m.head.forEach((h, i) => {
    const t = m.track[i];
    if (!t) return;
    if (Math.abs(h.y - t.y) > 0.5)
      fail(stage, "timeline-rows", `row ${i} "${h.name}": head y=${h.y} vs track y=${t.y}`);
    if (Math.abs(h.h - t.h) > 0.5)
      fail(stage, "timeline-rows", `row ${i} "${h.name}": head h=${h.h} vs track h=${t.h}`);
  });

  /* --- rule: layer bar fits inside its row and is centred --- */
  for (const bar of m.bars) {
    const t = bar.row;
    if (!t) { fail(stage, "timeline-bar", "a bar has no owning row"); continue; }
    if (bar.h > t.h) fail(stage, "timeline-bar", `bar h=${bar.h} exceeds row h=${t.h}`);
    const centre = bar.y + bar.h / 2;
    const rowCentre = t.y + t.h / 2;
    if (Math.abs(centre - rowCentre) > 0.6)
      fail(stage, "timeline-bar", `bar centre ${centre} vs row centre ${rowCentre}`);
  }

  /* --- rule: ruler ticks are evenly spaced (one time grid) --- */
  const majors = m.ruler.filter((r) => r.major);
  if (majors.length >= 3) {
    const gaps = majors.slice(1).map((r, i) => +(r.x - majors[i].x).toFixed(2));
    const min = Math.min(...gaps);
    const max = Math.max(...gaps);
    if (max - min > 1)
      fail(stage, "ruler-grid", `major tick gaps uneven: ${gaps.join(", ")}`);
  }

  /* --- rule: property values share one trailing edge within each panel.
     §1.16 では値幅は内容なりなので、左端ではなく右端で揃える --- */
  const byPanel = new Map<string, number[]>();
  for (const p of m.props) {
    if (p.value?.x === undefined) continue;
    const list = byPanel.get(p.panel) ?? [];
    list.push(+(p.value.x + p.value.w).toFixed(2));
    byPanel.set(p.panel, list);
  }
  for (const [panel, rs] of byPanel) {
    /* サブピクセルの丸めを許容するため 0.6px 以内は同じ列とみなす */
    const clusters: number[][] = [];
    for (const r of rs) {
      const c = clusters.find((g) => Math.abs(g[0] - r) <= 0.6);
      if (c) c.push(r); else clusters.push([r]);
    }
    if (clusters.length > 1)
      fail(stage, "prop-trail", `panel "${panel}": value trailing edge differs across rows: ${clusters.map((g) => g[0]).join(", ")}`);
  }

  /* --- rule: keyframe affordance and label keep a readable order ---
     v3(§1.16): label → affordance → value。旧 variant: affordance は値の左 */
  for (const p of m.props) {
    if (!p.affix || !p.value || !p.labelBox) continue;
    if (V3) {
      const labelRight = p.labelBox.x + p.labelBox.w;
      const affixRight = p.affix.x + p.affix.w;
      if (p.affix.x < labelRight - 0.6)
        fail(stage, "prop-affix", `"${p.label}": affordance overlaps the label`);
      if (affixRight > p.value.x + 0.6)
        fail(stage, "prop-affix", `"${p.label}": affordance is right of the value`);
    } else if (p.affix.x > p.value.x) {
      fail(stage, "prop-affix", `"${p.label}": affordance is right of the value`);
    }
  }

  /* --- §1.16 rules: selection surface / tab shape / borderless values --- */
  if (V3) {
    for (const s of m.selSurfaces) {
      if (s.before !== "none")
        fail(stage, "selection-surface", `${s.cls}: selection still uses a ::before edge bar`);
      if (!s.ring.includes("inset"))
        fail(stage, "selection-surface", `${s.cls}: selection has no inset ring (${s.ring || "none"})`);
    }
    for (const t of m.activeTabs) {
      if (t.radius === "0px")
        fail(stage, "tab-shape", "active tab has no rounded selection surface");
      if (t.shadow.includes("-2px"))
        fail(stage, "tab-shape", "active tab still carries the underline accent");
    }
    for (const v of m.valueChrome) {
      if (v.border !== "0px")
        fail(stage, "value-chrome", `value cell still has a border (${v.border})`);
    }
  }

  /* --- rule: a property row is affix | label | value, always three cells --- */
  for (const r of m.propRows) {
    if (r.kids.length !== 3)
      fail(stage, "prop-cells", `"${r.labelText}" has ${r.kids.length} cells: ${r.kids.join(", ")}`);
    if (r.labelScroll > r.labelW + 1)
      fail(stage, "prop-label", `"${r.labelText}" is truncated (${r.labelW}px of ${r.labelScroll}px)`);
  }

  /* --- rule: tabs do not wrap --- */
  for (const t of m.tabs) {
    if (t.scrollH > t.clientH + 1)
      fail(stage, "tab-nowrap", `"${t.text}" wraps (scrollH=${t.scrollH} clientH=${t.clientH})`);
  }

  /* --- rule: a tab label belongs to exactly one strip in a column ---
     1 つの panel に 2 本の tab strip を置き、同じ名前の tab を
     両方に載せると、「どちらが有効なタブか」が読めなくなる。 */
  const seen = new Map<string, string[]>();
  for (const strip of m.strips) {
    for (const label of strip.labels) {
      const key = `${strip.column}|${label}`;
      seen.set(key, [...(seen.get(key) ?? []), label]);
    }
  }
  for (const [key, labels] of seen) {
    if (labels.length > 1) {
      const [, label] = key.split("|");
      fail(stage, "tab-unique", `tab "${label}" appears in ${labels.length} strips of the same column`);
    }
  }

  /* --- rule: no checkerboard behind an opaque comp --- */
  if (m.checker > 0)
    fail(stage, "viewer-alpha", `checkerboard present behind the comp (${m.checker})`);

  /* --- rule: graph editor states its target property and axis units --- */
  if (stage === "animate") {
    if (!m.graphAxis.hasTarget) fail(stage, "graph-target", "no target property shown");
    if (!m.graphAxis.hasValueAxis) fail(stage, "graph-axis", "no value axis label");
    if (!m.graphAxis.hasTimeAxis) fail(stage, "graph-axis", "no time axis label");
    if (m.graphAxis.valueTicks < 3) fail(stage, "graph-axis", `value axis has ${m.graphAxis.valueTicks} ticks`);
    if (m.graphAxis.timeTicks < 3) fail(stage, "graph-axis", `time axis has ${m.graphAxis.timeTicks} ticks`);

    /* --- rule: the graph shares the ruler's time origin --- */
    if (m.rulerPlayhead && m.graphPlayhead) {
      const dx = Math.abs(m.rulerPlayhead.x - m.graphPlayhead.x);
      if (dx > 1)
        fail(stage, "playhead-align",
          `ruler playhead x=${m.rulerPlayhead.x} vs graph playhead x=${m.graphPlayhead.x} (Δ${dx})`);
    } else if (!m.rulerPlayhead || !m.graphPlayhead) {
      fail(stage, "playhead-align", "ruler or graph playhead is missing");
    }
  }

  /* --- rule: audio track renders an amplitude envelope, not flat blocks --- */
  if (stage === "composite" || stage === "review") {
    if (m.waveform === 0) fail(stage, "waveform", "audio track has no waveform");
  }

  /* --- rule: scopes state what they measure and carry their units --- */
  if (stage === "finish") {
    if (m.scopes.length < 2) fail(stage, "scope-axes", `only ${m.scopes.length} scope shown`);
    for (const sc of m.scopes) {
      if (!sc.caption) fail(stage, "scope-axes", "a scope has no caption");
      if (!sc.hasAxis) fail(stage, "scope-axes", `scope "${sc.caption}" has no axis or unit`);
    }
  }

  /* --- rule: the viewer timecode is viewer chrome, not part of the artwork --- */
  if (m.tcInsideFrame)
    fail(stage, "viewer-chrome", "viewer timecode overlaps the composition frame");

  /* --- rule: the status bar and the highlighted row name the same object --- */
  if (m.statusSelection && m.selectedNames.length) {
    const named = m.statusSelection.replace(/^Selection:\s*/, "");
    const hit = m.selectedNames.some((n) => named.includes(n) || n.includes(named));
    if (!hit)
      fail(stage, "selection", `status bar says "${named}" but the highlighted row is "${m.selectedNames.join(", ")}"`);
  }
}

await browser.close();

/* ---- report ---- */
const stageSummaries = Object.entries(facts).map(([stage, m]: [string, any]) => ({
  stage,
  rows: `${m.head.length} head / ${m.track.length} track`,
  rulerMajors: m.ruler.filter((r: any) => r.major).length,
  propTrail: [...new Set(m.props.map((p: any) => p.value ? +(p.value.x + p.value.w).toFixed(2) : null))],
  tabs: m.tabs.length,
}));

console.log("geometry facts");
for (const s of stageSummaries) console.log(" ", JSON.stringify(s));

if (failures.length === 0) {
  console.log("\nPASS — all structural contracts hold");
  process.exit(0);
}

console.log(`\nFAIL — ${failures.length} contract violation(s)`);
for (const f of failures) console.log(`  [${f.stage}] ${f.rule}: ${f.detail}`);
process.exit(1);

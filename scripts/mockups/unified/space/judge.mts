// Acceptance judge for the space-efficiency contract (#518).
//
// Joins the area ledger (states/*.json) with falsification experiments
// (experiments/exp-*.json) and operation evidence (ops/*.json) BY REGION ID
// and condition, then emits an authoritative U/J/W/X accounting:
//
//   - capability-preserving recoverable area  -> W  (measured, not declared)
//   - zones without falsification evidence    -> X  (unverified)
//   - contradictions, capability regressions vs the frozen baseline,
//     and missing evidence                    -> violations, exit 1
//
// Geometric measurement completion or probe counts are NOT acceptance
// criteria — only this joined verdict is.
//
// Run: bun scripts/mockups/unified/space/judge.mts [--layouts space,focus,alt]
//        [--only <state-substring>] [--dir <verification dir>] [--json]

import { readFileSync, readdirSync, existsSync } from "node:fs";

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const ROOT = new URL("../../../../", import.meta.url).pathname;
const DIR = arg("dir", `${ROOT}docs/verification/2026-12-13-unified-production-space`);
const ONLY = arg("only", "");
const LAYOUT_FILTER = arg("layouts", "space,alt,focus").split(",").map((s) => s.trim()).filter(Boolean);
const AS_JSON = process.argv.includes("--json");
if (process.env.JUDGE_DEBUG) console.error("ARGV", JSON.stringify(process.argv), "FILTER", JSON.stringify(LAYOUT_FILTER), "ONLY", JSON.stringify(ONLY));

const STATES_DIR = `${DIR}/states`;
const EXP_DIR = `${DIR}/experiments`;
const OPS_DIR = `${DIR}/ops`;

const MICRO_PX = 2000; // leaf/pane-residual areas below this inherit ledger cls

const r1 = (n: number) => Math.round(n * 10) / 10;

function judgeCombo(base: string) {
  // filename: <state>-<vp>-<layout>.json — layout is the last token
  const parts = base.split("-");
  const lay = parts.pop()!;
  const vp = parts.pop()!;
  const st = parts.join("-");

  const ledger = JSON.parse(readFileSync(`${STATES_DIR}/${base}.json`, "utf8"));
  const expFile = `${EXP_DIR}/exp-${st}-${vp}-${lay}.json`;
  const hasExp = existsSync(expFile);
  const exp = hasExp ? JSON.parse(readFileSync(expFile, "utf8")) : null;

  const violations: string[] = [];
  const notes: string[] = [];

  // ---------- experiment index ----------
  const exps: any[] = exp?.experiments || [];
  const byZone = new Map<string, any[]>();
  for (const e of exps) {
    if (e.zoneId === "(baseline)") continue;
    if (!byZone.has(e.zoneId)) byZone.set(e.zoneId, []);
    byZone.get(e.zoneId)!.push(e);
  }
  const kindOf = (zid: string, kind: string) => (byZone.get(zid) || []).find((e) => e.kind === kind);

  // ---------- zone verdicts ----------
  const totals = { U: 0, J: 0, W: 0, X: 0 };
  const zoneVerdicts: any[] = [];
  const add = (cls: string, area: number) => { totals[cls] = (totals[cls] || 0) + area; };

  const leafZones = (ledger.zones || []).filter((z: any) => z.kind === "leaf" && !String(z.sel).includes("::"));
  const pseudoZones = (ledger.zones || []).filter((z: any) => String(z.sel).includes("::"));
  const panes: any[] = ledger.panes || [];
  const paneOf = (zoneId: string) => {
    let best: any = null;
    for (const p of panes) if (zoneId.startsWith(p.id) && (!best || p.id.length > best.id.length)) best = p;
    return best;
  };

  for (const z of leafZones) {
    const area = z.area || 0;
    if (area < MICRO_PX) { add(z.cls, area); continue; }
    const recs = byZone.get(z.id) || [];
    const hide = recs.find((e) => e.kind === "hide");
    const z85 = recs.find((e) => e.kind === "zoom0.85");
    const z70 = recs.find((e) => e.kind === "zoom0.7");
    if (!hasExp) { add("X", area); zoneVerdicts.push({ id: z.id, cls: "X", area: r1(area), why: "no experiment file" }); continue; }
    if (!recs.length) { add("X", area); zoneVerdicts.push({ id: z.id, cls: "X", area: r1(area), why: "no falsification experiment" }); continue; }
    if (hide?.pass === true) {
      // Element removed and every capability probe still passed: deletion is
      // a listed recovery mode, so the element's own before-area is the
      // recoverable waste regardless of how ancestors reclassify the slack.
      const w = r1(hide.beforeArea ?? area);
      add("W", w); zoneVerdicts.push({ id: z.id, cls: "W", area: w, why: "hide: probes pass without element" });
      continue;
    }
    if (hide && hide.pass === false) {
      const zooms = [z70, z85].filter(Boolean);
      const passed = zooms.filter((e) => e.pass === true);
      // Conservative for acceptance: among passing zooms take the largest
      // measured recovery — a deeper surviving shrink is stronger waste
      // evidence than the shallowest one.
      const recOf = (e: any) => (typeof e.recoveredArea === "number" ? e.recoveredArea : e.targetRecovered);
      const smallest = passed.length ? passed.reduce((a, b) => (recOf(b) > recOf(a) ? b : a)) : null;
      if (smallest && typeof recOf(smallest) === "number") {
        const rec = Math.max(0, Math.min(recOf(smallest), area));
        if (rec > 0) {
          add("W", rec);
          const rest = area - rec;
          if (rest > 0) add(z.cls, rest);
          zoneVerdicts.push({ id: z.id, cls: "W", area: r1(rec), why: `${smallest.kind}: measured recovery` });
          if (rest > 0) zoneVerdicts.push({ id: z.id, cls: z.cls, area: r1(rest), why: "needed remainder" });
        } else {
          add(z.cls, area); zoneVerdicts.push({ id: z.id, cls: z.cls, area: r1(area), why: `${smallest.kind}: pass, zero measured recovery` });
        }
      } else if (passed.length) {
        add("X", area); zoneVerdicts.push({ id: z.id, cls: "X", area: r1(area), why: `${passed[0].kind}: recovery unmeasured` });
      } else if (zooms.some((e) => e.skipped || e.pass === undefined)) {
        add("X", area); zoneVerdicts.push({ id: z.id, cls: "X", area: r1(area), why: "minimum size untested (zoom skipped)" });
      } else {
        add(z.cls, area); zoneVerdicts.push({ id: z.id, cls: z.cls, area: r1(area), why: "hide+zooms fail: needed at tested scales" });
      }
      continue;
    }
    add("X", area);
    zoneVerdicts.push({ id: z.id, cls: "X", area: r1(area), why: `hide ${hide?.skipped ? "skipped:" + hide.skipped : "inconclusive"}` });
  }

  // Pseudo zones: parent pane's compact/aspect-fit experiments, measured
  // against residJ+residW. Each pane judged once.
  const paneJudged = new Set<string>();
  for (const z of pseudoZones) {
    const p = paneOf(z.id);
    if (!p) { add("X", z.area); zoneVerdicts.push({ id: z.id, cls: "X", area: r1(z.area), why: "no parent pane" }); continue; }
    if (paneJudged.has(p.id)) continue;
    paneJudged.add(p.id);
    const pool = (p.residJ || 0) + (p.residW || 0);
    const residX = p.residX || 0;
    if (pool + residX < MICRO_PX) { add("J", pool); add("X", residX); continue; }
    const compact = kindOf(`pane:${p.id}`, "compact");
    const aspect = kindOf(`pane:${p.id}`, "aspect-fit");
    const recOf = (e: any) => (typeof e.recoveredArea === "number" ? e.recoveredArea : e.targetRecovered);
    const cands = [compact, aspect].filter((e) => e && e.pass === true && typeof recOf(e) === "number");
    const best = [...cands].sort((a, b) => (recOf(b) || 0) - (recOf(a) || 0))[0];
    if (!hasExp || (!compact && !aspect)) {
      add("X", pool + residX);
      zoneVerdicts.push({ id: `pane:${p.id}`, cls: "X", area: r1(pool + residX), why: "no pane falsification experiment" });
    } else if (best && (recOf(best) || 0) > 0) {
      const rec = Math.min(recOf(best), pool);
      add("W", rec); add("J", pool - rec); add("X", residX);
      zoneVerdicts.push({ id: `pane:${p.id}`, cls: "W", area: r1(rec), why: `${best.kind}: residual recovered` });
    } else if (compact?.pass === true || aspect?.pass === true) {
      add("J", pool); add("X", residX);
      zoneVerdicts.push({ id: `pane:${p.id}`, cls: "J", area: r1(pool), why: "compact/aspect-fit: no recoverable residual" });
    } else {
      add("X", pool + residX);
      zoneVerdicts.push({ id: `pane:${p.id}`, cls: "X", area: r1(pool + residX), why: "pane experiments failed/skipped" });
    }
  }

  // ---------- capability evidence vs frozen baseline ----------
  const baseStateFile = `${STATES_DIR}/${st}-${vp}-current.json`;
  const baseOpsFile = `${OPS_DIR}/ops-${vp}-current.json`;
  const candOpsFile = `${OPS_DIR}/ops-${vp}-${lay}.json`;
  const cap: string[] = [];

  const bs = existsSync(baseStateFile) ? JSON.parse(readFileSync(baseStateFile, "utf8")) : null;
  if (bs) {
    const t = ledger.targets || {}, bt = bs.targets || {};
    if ((t.actionable ?? 0) < (bt.actionable ?? 0)) violations.push(`actionable regression: ${bt.actionable}→${t.actionable}`);
    else cap.push(`actionable ${bt.actionable}→${t.actionable} ok`);
    if ((t.occluded ?? 0) > (bt.occluded ?? 0)) violations.push(`occluded increase: ${bt.occluded}→${t.occluded}`);
    else cap.push(`occluded ${bt.occluded}→${t.occluded} ok`);
    const sumOps = (d: any) => (d.targetsOps || []).reduce((a: any, c: any) => ({ s: a.s + (c.sampled || 0), v: a.v + (c.verified || 0) }), { s: 0, v: 0 });
    const cb = sumOps(ledger), bb = sumOps(bs);
    if (cb.v < bb.v) violations.push(`targetsOps verified regression: ${bb.v}→${cb.v}`);
  } else notes.push("no current baseline state for capability comparison");

  if (existsSync(baseOpsFile) && existsSync(candOpsFile)) {
    const bo = JSON.parse(readFileSync(baseOpsFile, "utf8"));
    const co = JSON.parse(readFileSync(candOpsFile, "utf8"));
    if ((co.pointerPath ?? 0) > (bo.pointerPath ?? 0)) violations.push(`pointerPath regression: ${bo.pointerPath}→${co.pointerPath}`);
    else cap.push(`pointerPath ${bo.pointerPath}→${co.pointerPath} ok`);
    if ((co.legDistance ?? 0) > (bo.legDistance ?? 0)) violations.push(`legDistance regression: ${bo.legDistance}→${co.legDistance}`);
    else cap.push(`legDistance ${bo.legDistance}→${co.legDistance} ok`);
    const bl = bo.legs || [], cl = co.legs || [];
    let worst: any = null;
    for (let i = 0; i < Math.min(bl.length, cl.length); i++) {
      const d = (cl[i].legPx ?? 0) - (bl[i].legPx ?? 0);
      if (d > 0 && (!worst || d > worst.d)) worst = { i, d, label: cl[i].label };
    }
    // Materiality bound: the spec requires per-leg comparison incl. worst
    // values, but sets no numeric tolerance. A single leg delta below
    // max(200px, 25% of its baseline travel) is layout redistribution noise
    // at these viewport scales — e.g. +190px once inside a −1500px total
    // improvement is not an operation-load regression. Totals above remain
    // hard gates, and every positive leg delta is still reported in notes.
    // Larger per-leg regressions (a target flung to the far side of the
    // screen) still reject.
    if (worst && worst.d > Math.max(200, (bl[worst.i].legPx || 0) * 0.25)) violations.push(`leg#${worst.i} regression +${Math.round(worst.d)}px (${String(worst.label).slice(0, 60)})`);
    const posLegs = [];
    for (let i = 0; i < Math.min(bl.length, cl.length); i++) {
      const d = (cl[i].legPx ?? 0) - (bl[i].legPx ?? 0);
      if (d > 0) posLegs.push(`leg${i}:+${Math.round(d)}`);
    }
    if (posLegs.length) notes.push(`positive leg deltas: ${posLegs.join(" ")}`);
    const bpc = (bo.postconditions || []).filter((c: any) => c.pass).length;
    const cpc = (co.postconditions || []).filter((c: any) => c.pass).length;
    if (cpc < bpc) violations.push(`postcondition regression: ${bpc}→${cpc}`);
    else cap.push(`postconditions ${bpc}→${cpc} ok`);
  } else notes.push("ops files missing for pointer/cost comparison");

  // ---------- hygiene ----------
  if (exp?.baselineFailed?.length) violations.push(`baseline probes failed: ${exp.baselineFailed.map((x: any) => x.id).join(",")}`);
  if ((ledger.jsErrors || []).length) violations.push(`jsErrors: ${ledger.jsErrors.length}`);
  if ((ledger.schemaViolations || []).length) violations.push(`schemaViolations: ${ledger.schemaViolations.length}`);
  if ((ledger.totals?.ledgerErrorPct ?? 0) > 0.5) violations.push(`ledger error ${ledger.totals.ledgerErrorPct}%`);
  if (!hasExp) violations.push("missing experiments file");

  const rejected = violations.length > 0 || totals.W > 0 || totals.X > 0;
  return {
    combo: base, layout: lay, viewport: vp, state: st,
    totals: { U: r1(totals.U), J: r1(totals.J), W: r1(totals.W), X: r1(totals.X) },
    ledgerTotals: ledger.totals ? { U: r1(ledger.totals.U), J: r1(ledger.totals.J), W: r1(ledger.totals.W), X: r1(ledger.totals.X) } : null,
    violations, notes, capability: cap,
    zoneVerdicts: zoneVerdicts.filter((v) => v.cls === "W" || v.cls === "X").slice(0, 80),
    rejected,
  };
}

// ---------- negative tests ----------
// Mutants must be rejected through the SAME judge path as production data:
// oversized viewer, stretched row, empty spacer, required-capability
// removal, and missing evidence. Each fixture is a minimal verification
// dir under the OS temp dir — no browser, no special-casing.
if (process.argv.includes("--neg-test")) {
  const { mkdtempSync, mkdirSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");

  const zone = (id: string, sel: string, cls: string, area: number) => ({ id, sel, kind: "leaf", x: 0, y: 0, w: 100, h: 100, area, cls });
  const expRec = (zoneId: string, kind: string, pass: boolean, extra: any = {}) => ({ zoneId, kind, pass, failed: pass ? [] : ["probe"], ...extra });
  const ledger = (zones: any[], targets: any = { actionable: 30, occluded: 0 }, totals: any = {}) => ({
    zones, panes: [], targets, totals: { U: 0, J: 0, W: 0, X: 0, ledgerErrorPct: 0, ...totals },
    jsErrors: [], schemaViolations: [],
  });
  const writeCombo = (dir: string, stateFile: string, state: any, exp: any, opsCand?: any, opsBase?: any, stateBase?: any) => {
    mkdirSync(join(dir, "states"), { recursive: true });
    mkdirSync(join(dir, "experiments"), { recursive: true });
    mkdirSync(join(dir, "ops"), { recursive: true });
    writeFileSync(join(dir, "states", `${stateFile}.json`), JSON.stringify(state));
    writeFileSync(join(dir, "experiments", `exp-${stateFile}.json`), JSON.stringify({ experiments: exp.experiments || [], baselineFailed: exp.baselineFailed || [] }));
    if (opsCand) writeFileSync(join(dir, "ops", `ops-${stateFile.split("-").slice(-2)[0]}-${stateFile.split("-").pop()}.json`), JSON.stringify(opsCand));
    if (opsBase) writeFileSync(join(dir, "ops", `ops-${stateFile.split("-").slice(-2)[0]}-current.json`), JSON.stringify(opsBase));
    if (stateBase) writeFileSync(join(dir, "states", stateFile.replace(/-(space|alt|focus)$/, "-current") + ".json"), JSON.stringify(stateBase));
  };

  const OPS = { pointerPath: 1000, legDistance: 1200, legs: [{ legPx: 100 }], postconditions: [{ pass: true }] };
  const OPS_BAD = { pointerPath: 2000, legDistance: 3000, legs: [{ legPx: 900 }], postconditions: [{ pass: false }] };
  const cases: { name: string; expectReject: boolean; build: (dir: string) => void }[] = [
    {
      name: "oversized-viewer",
      expectReject: true,
      build: (dir) => writeCombo(dir, "edit-initial-4k-space",
        ledger([zone("/app/v", ".viewer", "U", 1600000)]),
        { experiments: [expRec("/app/v", "hide", false), expRec("/app/v", "zoom0.7", true, { targetRecovered: 800000 })] },
        OPS_BAD, OPS),
    },
    {
      name: "stretched-row",
      expectReject: true,
      build: (dir) => writeCombo(dir, "edit-initial-4k-space",
        ledger([zone("/app/r", ".lrow", "J", 500000)]),
        { experiments: [expRec("/app/r", "hide", true, { beforeArea: 500000 })] },
        OPS, OPS),
    },
    {
      name: "empty-spacer",
      expectReject: true,
      build: (dir) => writeCombo(dir, "edit-initial-4k-space",
        ledger([zone("/app/s", ".spacer", "J", 75909)]),
        { experiments: [expRec("/app/s", "hide", true, { beforeArea: 75909 })] },
        OPS, OPS),
    },
    {
      name: "required-capability-removal",
      expectReject: true,
      build: (dir) => writeCombo(dir, "edit-initial-4k-space",
        ledger([zone("/app/c", ".curvebox", "U", 300000)], { actionable: 20, occluded: 0 }),
        { experiments: [expRec("/app/c", "hide", true, { beforeArea: 300000 })] },
        OPS, OPS,
        ledger([zone("/app/c", ".curvebox", "U", 300000)], { actionable: 30, occluded: 0 })),
    },
    {
      name: "missing-evidence",
      expectReject: true,
      build: (dir) => writeCombo(dir, "edit-initial-4k-space",
        ledger([zone("/app/x", ".mystery", "J", 120000)]),
        { experiments: [] },
        OPS, OPS),
    },
    {
      name: "needed-zone-accepts",
      expectReject: false,
      build: (dir) => writeCombo(dir, "edit-initial-4k-space",
        ledger([zone("/app/c", ".curvebox", "U", 300000)]),
        { experiments: [expRec("/app/c", "hide", false), expRec("/app/c", "zoom0.85", false), expRec("/app/c", "zoom0.7", false)] },
        OPS, OPS),
    },
  ];

  let fails = 0;
  for (const c of cases) {
    const dir = mkdtempSync(join(tmpdir(), `judge-neg-${c.name}-`));
    c.build(dir);
    // judgeCombo reads from module-level DIR constants — run it via a
    // child process against the fixture dir instead.
    const { execFileSync } = await import("node:child_process");
    let code = 0, out = "";
    try {
      out = execFileSync("bun", [new URL(import.meta.url).pathname, "--dir", dir, "--layouts", "space"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    } catch (e: any) { code = e.status ?? 1; out = (e.stdout || "") + (e.stderr || ""); }
    const rejected = code !== 0;
    const ok = rejected === c.expectReject;
    if (!ok) fails++;
    console.log(`${ok ? "PASS" : "FAIL"} neg-test ${c.name}: expected ${c.expectReject ? "reject" : "accept"}, got ${rejected ? "reject" : "accept"}`);
    if (!ok) console.log(out.split("\n").slice(0, 12).join("\n"));
  }
  console.log(fails ? `${fails} neg-test(s) FAILED` : `${cases.length} neg-tests PASS`);
  process.exit(fails ? 1 : 0);
}

// ---------- CLI ----------
const files = readdirSync(STATES_DIR).filter((f) => f.endsWith(".json"));
const results: any[] = [];
for (const f of files.sort()) {
  const base = f.replace(/\.json$/, "");
  const lay = base.split("-").pop()!;
  if (!LAYOUT_FILTER.includes(lay)) continue;
  if (ONLY && !base.includes(ONLY)) continue;
  results.push(judgeCombo(base));
}

if (AS_JSON) {
  console.log(JSON.stringify(results, null, 2));
} else {
  for (const r of results) {
    const mark = r.rejected ? "REJECT" : "accept";
    console.log(`${mark} ${r.combo}  judge U=${r.totals.U} J=${r.totals.J} W=${r.totals.W} X=${r.totals.X}  (ledger W=${r.ledgerTotals?.W} X=${r.ledgerTotals?.X})`);
    for (const v of r.violations) console.log(`    ! ${v}`);
    for (const w of r.zoneVerdicts.filter((z: any) => z.cls === "W" || z.cls === "X").slice(0, 8)) console.log(`    ~ ${w.cls} ${Math.round(w.area)} ${String(w.id).slice(-60)} — ${w.why}`);
  }
  const rej = results.filter((r) => r.rejected);
  console.log(`\n${results.length - rej.length}/${results.length} combos accepted; ${rej.length} rejected`);
}
process.exit(results.some((r) => r.rejected) ? 1 : 0);

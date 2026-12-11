#!/usr/bin/env bun
/**
 * T06 negative fixtures for geometry-check.
 *
 * Each case injects one known defect via `geometry-check.mts --defect`
 * and asserts that the *expected rule ID* rejects it — not merely that
 * the run fails. A detector that stays silent on a seeded defect is a
 * coverage hole (acceptance.md FR-11).
 *
 * Usage:
 *   bun scripts/quality/geometry-negative.mts [--port 8471] [--root mockups] [--out results.json]
 */

import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const PORT = opt("port", "8471");
const ROOT = opt("root", "mockups");
const OUT = opt("out", "");
const VARIANT = opt("variant", "current");

type Case = { defect: string; rule: string; fr: string; stage?: string };
const CASES: Case[] = [
  /* FR-02: 選択の装飾枠・outline・inset ring */
  { defect: "sel-frame", rule: "selection-surface", fr: "FR-02" },
  { defect: "sel-outline", rule: "selection-surface", fr: "FR-02" },
  { defect: "sel-inset", rule: "selection-surface", fr: "FR-02" },
  /* FR-03: keyed で値端が動く / X-Y 列の逆転 */
  { defect: "prop-shift", rule: "prop-trail", fr: "FR-03" },
  { defect: "vec-swap", rule: "prop-axis", fr: "FR-03" },
  /* FR-06: Project 行頭の分類 rail */
  { defect: "class-rail", rule: "class-rail", fr: "FR-06" },
  /* FR-08: 全目盛の長い timecode 反復 */
  { defect: "ruler-long", rule: "ruler-label", fr: "FR-08" },
  /* R06a: timeline rows への装飾 fade */
  { defect: "tl-fade", rule: "tl-scroll-fade", fr: "R06a" },
  /* R04c: project 名が rail 幅で clip される */
  { defect: "name-clip", rule: "project-name-fit", fr: "R04c" },
  /* R04b: comp timecode を mm:ss と誤読した duration trail */
  { defect: "dur-wrong", rule: "project-duration", fr: "R04b" },
  /* R03b: 数値 glyph の anchor が group の対応 slot からずれる */
  { defect: "anchor-shift", rule: "prop-anchor", fr: "R03b" },
  /* R03b: editable 値から sunken の affordance 面が消える */
  { defect: "face-strip", rule: "value-affordance", fr: "R03b" },
  /* R03c: 数字だけが動き unit slot は固定 — digit+unit 合算では
     検出できないため数値 glyph の右端だけを測る anchor が必須 */
  { defect: "unit-num-shift", rule: "prop-anchor", fr: "R03c" },
  /* R08: Finish の 4 scope が縦積み・画面外へ押し出される配置回帰 */
  { defect: "scope-stack", rule: "scope-layout", fr: "R08", stage: "finish" },
  /* R03d: anchor を保ったまま数値セルを圧縮し末尾を見切れさせる。
     numeric anchor PASS を clip の免罪符にしない独立 rule が必須 */
  { defect: "val-clip", rule: "value-clip", fr: "R03d" },
  /* B05a: shell slot の重なり・退化・viewport 外れ。
     workspace/dockwin の配置崩壊を契約 rule で拒否する */
  { defect: "shell-collapse", rule: "shell-layout", fr: "B05a" },
];

const results = CASES.map((c) => {
  const stage = c.stage ?? "composite";
  const r = spawnSync("bun", [
    "scripts/quality/geometry-check.mts",
    "--variant", VARIANT, "--only", stage,
    "--defect", c.defect, "--port", PORT, "--root", ROOT,
  ], { encoding: "utf8" });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  const fired = out.includes(`[${stage}] ${c.rule}`);
  return {
    defect: c.defect, expectedRule: c.rule, fr: c.fr, stage,
    exitCode: r.status, ruleFired: fired,
    failLines: out.split("\n").filter((l) => l.includes(`[${stage}]`)).slice(0, 6),
  };
});

for (const r of results) {
  console.log(`${r.ruleFired ? "PASS" : "FAIL"} ${r.defect} -> ${r.expectedRule} (${r.fr})`);
  for (const l of r.failLines) console.log(`      ${l.trim()}`);
}

const bad = results.filter((r) => !r.ruleFired);
if (OUT) writeFileSync(OUT, JSON.stringify({ variant: VARIANT, results }, null, 2) + "\n");
if (bad.length) {
  console.log(`\nFAIL — ${bad.length} defect(s) not rejected by the expected rule`);
  process.exit(1);
}
console.log(`\nPASS — all ${results.length} negative fixtures rejected by their expected rule IDs`);

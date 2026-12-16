# Session state — #518 space-efficiency judge iteration

## Running background jobs (check /tmp logs)
- `eval.mts --layouts space,alt,focus --only edit-*` → /tmp/eval-edit-kf4k.log (refreshing ledgers after kf4k removal; ~done with 4k, then qhd/fhd)
- `probe.mts --layouts space,alt,focus --shard i/4` ×4 → /tmp/probe2-shard{0..3}.log (full 99-combo re-run with fixed harness; ~1-2h total)

## This session's changes (committed)
- `c93c56b` mockup: 4K `.prop.dparam` → `.dpslide` full-width drag strip row2 + pointer drag handler (writes S.devEdits + automation lane like devedit). mix/*/4k W 690k→142641.
- `14cd578` probe+mockup: (a) tryMutation reloads page+state before EVERY experiment (probe state drift caused false element-not-found); (b) uniqueSel → nth-of-type full path (sibling groups like .section:N were unresolvable); (c) NEW probes: edit `ktlkey-select` (kkey+kfl click→cksel must MOVE; catches hidden .ktl), mix `devslide-drag`; (d) `.kf4k` keyframe list dropped for all candidates (`kflHTML` only when layout==='current' — which never happens in new file; no-kfl collapses column).

## Key facts
- eval verdicts: space/alt/focus all 99 combos ledger W≤142641 X=0 (topbar residual only). current has honest large W (baseline).
- judge.mts: hide-pass leaf → W=beforeArea; hide-fail+zoom-pass → W=recoveredArea; X=missing/inconclusive. REJECT on violations|W>0|X>0. `--neg-test` 15 PASS.
- Known remaining W sources seen in fresh exp (edit-initial-4k-space): `.ktl` was hide-pass→NOW fixed by ktlkey-select; `.s-head`/`.uptl-foot`/viewers/panes zoom0.7 pass → measured recovery W (candidate hasn't shrunk to proven min — likely keeps space rejected); `.section:N` X → fixed by uniqueSel+reload (verify in new run).
- Baseline `current` = frozen `mockups/unified-production.prev.html` (commit 0bc16fd); `?dense=1` unsupported there → edit-dense current skipped by design (judge notes, no violation).
- ops: space/focus/alt postconditions ~24/24; current/qhd curve-key-drag 22/24 = known baseline defect.
- Disk was full once; now ~23Gi free. http.server on :8473 serves mockups/.

## Remaining work
1. When jobs finish: `bun scripts/mockups/unified/space/judge.mts` (all combos) → collect verdicts.
2. Triage W/X: genuine recoverable → shrink candidate or accept rejection honestly; X → fix harness/mockup.
3. Regenerate area-summary.csv/ops-summary.csv if needed; update report.md (probe table is STALE — old run), spec records/space-efficiency.md if contract changed (it didn't — implementation only).
4. Visual review of changed surfaces (dpslide strip at 4K, kf4k removal) via codex CLI (claude unauthenticated); shots via scripts/mockups/unified/space/shots.mts.
5. Update Issue #518 + PR #519, commit+push. Honest status: acceptance likely NOT fully achieved (zoom-recovery W) — report as未達 with evidence, per spec "未達を完了として扱わない".

## Pipeline status (updated)
- eval edit re-run DONE: kf4k zone gone from ledgers, totals stable (column absorbed by curvebox).
- probe shards 0-3 STILL RUNNING with pre-rows-complete code → their list-row hide records will false-pass. Plan: let them finish (non-list experiments stay valid), then judge, then RE-PROBE only combos whose W/X traces to {.sec-title,.s-head,.uselane,.bindrow,.vrow,.rnode,.section} hide-pass zones, then final judge.
- rows-complete probe committed (8d0107b) but NOT in running shards.
- Machine under heavy external load (load avg ~40, rustc/browser jobs) — probe throughput ~25min/combo for vars; full suite needs hours.
- judge on 26 completed space combos: all REJECT — vars W in millions from sec-title/vrow hide-pass (rows-complete fixes), plus zoom-recovery W on s-head/viewers/uptl-foot/ktl that likely keeps space rejected → acceptance probably NOT achieved; report honestly.

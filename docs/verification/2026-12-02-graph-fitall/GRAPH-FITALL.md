# Graph Fit All

対象 SHA: `c7ce8090fb2383078ed98ba4e7635cf5b4ec4d68`

## 変更

- `mockups/app.html` に `?gfitall=1` を追加し、graph editor の横軸だけを対象 property の keyframe 範囲(+0.25s 余白)へ fit した。
- timeline / ruler / navigator の time 軸は変えていない。graph 内では `t2p` を shadow して `GT0..GT1` へ写像する。
- graph 右上の navigation に Fit All button を追加し、`?gfitall=` と active / `aria-pressed` を同期した。
- status bar の aid に `Fit All` を追加した。

## 証跡

- [app-animate-graph-default.webp](app-animate-graph-default.webp) — 既定では横軸 0–4s
- [app-animate-graph-fitall.webp](app-animate-graph-fitall.webp) — `?stage=animate&gfitall=1` で横軸が keyframe 範囲へ fit

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定: time 目盛 `0s..4s`、keyframe left `15/30/50/70/85%`
  - `?gfitall=1`: time 目盛 `0.35s..3.65s`、keyframe left `7.58/25.76/50/74.24/92.42%`、aid `Fit All`
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- Fit Selection(選択 keyframe 区間への fit)
- Auto-zoom graph height / Show Properties
- speed graph 固有の fit
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

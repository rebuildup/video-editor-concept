# Graph Fit Selection

対象 SHA: `56d902187e88f792f039cc82e035c16dd5c01d5e`

## 変更

- `mockups/app.html` に `?gfitsel=1` を追加し、graph editor の横軸を選択 keyframe の前後 keyframe 区間(+0.15s 余白)へ fit した。
- timeline / ruler / navigator の time 軸は変えていない。graph 内では `t2p` を shadow して `GT0..GT1` へ写像する。
- graph 右上の navigation に Fit Selection button を追加し、`?gfitsel=` と active / `aria-pressed` を同期した。
- status bar の aid に `Fit Selection` を追加した。

## 証跡

- [app-animate-graph-default.webp](app-animate-graph-default.webp) — 既定では横軸 0–4s
- [app-animate-graph-fitsel.webp](app-animate-graph-fitsel.webp) — `?stage=animate&gfitsel=1` で横軸が選択 keyframe 周辺へ fit

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定: time 目盛 `0s..4s`、keyframe left `15/30/50/70/85%`
  - `?gfitsel=1`: time 目盛 `0.45s..2.15s`、aid `Fit Selection`、選択周辺の keyframe が plot 内に寄る
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 複数 keyframe 選択への fit
- Auto-zoom graph height / Show Properties
- speed graph 固有の fit
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

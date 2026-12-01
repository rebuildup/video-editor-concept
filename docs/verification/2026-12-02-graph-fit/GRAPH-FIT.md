# Graph fit view

対象 SHA: `b4bbc2512af2853caf6df9d24e286a509bc7cee6`

## 変更

- `mockups/app.html` に `?gfit=1` を追加した。既定は off。
- value mode の graph editor で、縦軸を対象 property の keyframe 値域へ fit する(speed mode は既存の実測 scale を維持)。
- graph plot 右上の navigation に Fit toggle を追加し、status bar の aid に `Graph Fit` を追加した。

## 証跡

- [app-animate-graph-default.webp](app-animate-graph-default.webp) — 既定の value range(40–140)
- [app-animate-graph-fit.webp](app-animate-graph-fit.webp) — `?stage=animate&gfit=1` の fit range(100–130)

## 検証(同 SHA で実施)

- Playwright DOM 実測(`.tmp/check-graph-fit.mts`)— PASS
  - 既定 value 目盛は `40 / 60 / 80 / 100 / 120 / 140`
  - `?gfit=1` で `100 / 110 / 120 / 130` へ fit、Fit button active、aid `Graph Fit`
  - Fit toggle の click で `?gfit=1` / 解除を往復、pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

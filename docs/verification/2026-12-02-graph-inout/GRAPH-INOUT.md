# Graph layer in/out markers

対象 SHA: `f323376e4b037d1656c3a946b2fd687e8c7a993d`

## 変更

- `mockups/app.html` に `?ginout=1` を追加した。既定は off。
- graph editor の対象 layer(`Text — Title`)の in=0.6s / out=3.4s を graph plot の time 軸に縦 marker として描く。
- graph plot 右上の keyframe navigation に In/Out toggle を追加し、`?ginout=` の on/off を往復できるようにした。
- status bar の aid に `In/Out` を追加した。既定では aid を出さない。

## 証跡

- [app-animate-graph-default.webp](app-animate-graph-default.webp) — 既定の graph editor
- [app-animate-graph-inout.webp](app-animate-graph-inout.webp) — `?stage=animate&ginout=1`

## 検証(同 SHA で実施)

- Playwright DOM 実測(`.tmp/check-graph-inout.mts`)— PASS
  - 既定では `.g-bound` 0 件、In/Out button inactive、aid なし
  - `?ginout=1` で `.g-bound.in` が plot の 15%(0.6s)、`.g-bound.out` が 85%(3.4s)、title は `Text — Title in/out`
  - In/Out toggle の click で `?ginout=1` / 解除を往復、pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS(4 stage、rulerMajors / propValueX / tab 契約を維持)
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

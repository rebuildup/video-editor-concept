# Viewer transparency grid

対象 SHA: `3feb9af8a137d7c30434b280c20f87a64d09657f`

## 変更

- `mockups/app.html` に `?vgrid=1` を追加し、authoring viewer の背後に `.checker`(transparency grid)を表示する `VGRID` を追加した。
- toolbar に `Grid` button を追加し、active / `aria-pressed` を `?vgrid=` と同期した。
- status bar の aid に `Grid` を追加した。
- review / output preview(`viewer(false)`)では `.checker` を出さない。

## 証跡

- [app-composite-viewer-default.webp](app-composite-viewer-default.webp) — 既定では checker なし
- [app-composite-viewer-grid.webp](app-composite-viewer-grid.webp) — `?stage=composite&vgrid=1` で viewer 背後に checkerboard

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定: `.checker` なし、Grid 非 active、aid なし
  - `?vgrid=1`: `.checker` 表示(`display:block` / conic-gradient)、Grid active / `aria-pressed=true`、aid `Grid`
  - `?stage=review&vgrid=1`: `.checker` なし(output preview には出さない)
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- Region of Interest / channel shading / camera snapshot
- checker の sierra 寸法・色の厳密な再現
- grid の localStorage 永続化
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

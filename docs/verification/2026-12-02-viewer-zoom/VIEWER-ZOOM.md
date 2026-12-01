# Viewer magnification control

対象 SHA: `e8224e22ff4685a268ccd2bd66a7d21786230bfa`

## 変更

- `mockups/app.html` に `?vzoom=` を追加し、frame の高さを fit 基準の百分率で拡縮する `VZOOM` を追加した。
- frame を `.viewer-scroll` で包み、拡大時は pan できるようにした。
- viewer 左下に `.mag` control を追加し、`Fit / 50% / 150% / 200%` を click で巡回する。
- status bar の aid に `Zoom <n>%` を追加した。
- `mockups/css/ui.css` に `.viewer-scroll` / `.viewer .mag` を追加した。

## 証跡

- [app-composite-viewer-fit.webp](app-composite-viewer-fit.webp) — 既定 `Fit`
- [app-composite-viewer-zoom150.webp](app-composite-viewer-zoom150.webp) — `?stage=composite&vzoom=150` で frame 拡大 + scroll

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定: `.mag` `Fit`、frame height `406`、scroll fits、aid なし
  - `?vzoom=50`: `.mag` `50%`、frame height `203`、aid `Zoom 50%`
  - `?vzoom=150`: `.mag` `150%`、frame height `609`、scrollHeight `609` > clientHeight `461`(scroll 可能)、aid `Zoom 150%`
  - `.mag` click を 3 回で `vzoom=200` / `.mag` `200%`
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 実ピクセル基準の 100% 表示
- zoom の localStorage 永続化
- Region of Interest / channel shading / camera snapshot
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

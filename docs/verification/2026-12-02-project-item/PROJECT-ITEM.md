# Project item preview

対象 SHA: `edb78b634034b717f73a9fa4f4aac83efcb6e547`

## 変更

- `mockups/app.html` に `?pitem=` を追加した。既定は `hero_001.mov`。
- project panel body の先頭に選択 item の thumbnail / name / type / size / duration を表示する。
- footage / audio / comp の item row を `data-pitem` で選択可能にし、selected state を同期する。
- 非既定の project item 選択時に status bar の aid `Project Item` を出す。
- `mockups/css/ui.css` に `.pselect` と `.footage.selected` を追加した。

## 証跡

- [app-composite-project-default.webp](app-composite-project-default.webp) — 既定 `hero_001.mov` の preview
- [app-composite-project-audio.webp](app-composite-project-audio.webp) — `?stage=composite&pitem=ambient_loop.mp3` の audio preview

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定は `.pselect .pname` = `hero_001.mov`、meta = `QuickTime · 1.8 GB · 00:02:14`、選択 row = `hero_001.mov`、aid なし
  - `?pitem=ambient_loop.mp3` で meta = `MP3 · 9.6 MB · 10:00`、選択 row = `ambient_loop.mp3`、aid `Project Item`
  - `?pitem=Title_Sequence` で comp preview、選択 row = `Title_Sequence`、aid `Project Item`
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- project panel の column header / sort / 複数選択
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

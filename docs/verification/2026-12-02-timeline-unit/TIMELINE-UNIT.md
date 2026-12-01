# Timeline ruler unit(timecode / frames)

対象 SHA: `f32a9c35d6f92d38d92a6f4cb884345dac67dbfa`

## 変更

- `mockups/app.html` に `?unit=frames` を追加した。既定は timecode のまま。
- toolbar に Frames control を追加し、`?unit=` の on/off を往復できるようにした。
- ruler の major 目盛は `?unit=frames` で `0f / 30f / 60f / 90f / 120f`、graph editor の時間目盛も同じ frame 表記になる。
- status bar の aid に `Frames` を追加した。timecode 既定では aid を出さない。

## 証跡

- [app-composite-timecode.webp](app-composite-timecode.webp) — 既定の timecode 表示
- [app-composite-frames.webp](app-composite-frames.webp) — `?stage=composite&unit=frames`
- [app-animate-timecode.webp](app-animate-timecode.webp) — Animate stage の既定 graph 時間目盛
- [app-animate-frames.webp](app-animate-frames.webp) — `?stage=animate&unit=frames` の graph 時間目盛

## 検証(同 SHA で実施)

- Playwright DOM 実測(`.tmp/check-unit.mts`)— PASS
  - 既定 ruler major は `0:00:00:00` 〜 `0:00:04:00`、Frames button は inactive、aid なし
  - `?unit=frames` で ruler major は `0f / 30f / 60f / 90f / 120f`、button active、aid `Frames`
  - `?stage=animate&unit=frames` で graph 時間目盛も `0f / 30f / 60f / 90f / 120f`
  - `?stage=animate` 既定の graph 時間目盛は `0s / 1s / 2s / 3s / 4s` を維持
  - Frames control の click で `?unit=frames` / 解除を往復、pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS(4 stage、rulerMajors 5 / propValueX 一致)
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

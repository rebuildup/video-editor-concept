# Graph audio waveform

対象 SHA: `2bf9cf3c6546be3c04400cff6ec1ae26f313a067`

## 変更

- `mockups/app.html` に `?gwave=1` を追加した。既定は off。
- graph editor の plot で、grid / 目盛の上、curve / keyframe の下に comp の audio waveform を敷く。value / speed 両 mode で表示できる。
- waveform は `comp-art.js` の共有 `STRATA_WAVEFORM` を使い、timeline の audio layer bar と同じ作品データを共有する。
- graph plot 右上の navigation に waveform toggle を追加し、status bar の aid に `Waveform` を追加した。
- `mockups/css/ui.css` に `.g-wave` の配置・透過を追加した。

## 証跡

- [app-animate-graph-default.webp](app-animate-graph-default.webp) — 既定では waveform なし
- [app-animate-graph-wave.webp](app-animate-graph-wave.webp) — `?stage=animate&gwave=1` で graph 背後に waveform を表示

## 検証(同 SHA で実施)

- Playwright DOM 実測(`.tmp/check-graph-wave.mts`)— PASS
  - 既定は `.g-wave` なし、Waveform button 非 active、aid `Waveform` なし
  - `?gwave=1` で `.g-wave svg` あり(polygon/polyline 3 要素)、opacity `0.5`、button active、aid `Waveform`
  - `?gwave=1&gmode=speed` でも waveform あり
  - Waveform toggle の click で `?gwave=1` / 解除を往復、pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

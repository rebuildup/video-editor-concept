# Timeline Feet + Frames unit

対象 SHA: `31eed22883aa4f199f851d6f53b2ad03e9cfd73e`(実装 `31eed22` + 先行 fix `07646a4`)

## 変更

- `mockups/app.html` の `TIME_UNIT` に `feet` を追加し、`?unit=feet` で有効化した。
- `axisLabel` / `graphTimeLabel` に feet+frames 表記を追加した。35mm film 基準で 16 frames/foot、`0000+00` 形式。
- toolbar に Feet control(`data-unit-feet`, `i-feet`)を追加し、status bar aid に `Feet+Frames` を追加した。
- `mockups/icons.svg` に `i-feet` を追加した。
- `mockups/css/ui.css` で `.pselect .thumb` に `position: relative` を追加し、project item preview の SVG が viewport 全体へ absolute 配置されて toolbar click を遮る既存不具合を修正した。

## 証跡

- [app-composite-timecode.webp](app-composite-timecode.webp) — 既定 timecode
- [app-composite-feet.webp](app-composite-feet.webp) — `?stage=composite&unit=feet`
- [app-animate-feet.webp](app-animate-feet.webp) — `?stage=animate&unit=feet`(graph time tick)

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定: status / viewer `0:00:01:20`、aid なし、Feet button `active=false`/`aria-pressed=false`
  - `?unit=feet`: status / viewer `0003+02`、aid `Feet+Frames`、Feet button `active=true`/`aria-pressed=true`
  - ruler major ticks: `0000+00` / `0001+14` / `0003+12` / `0005+10` / `0007+08`
  - `?stage=animate&unit=feet` でも status / viewer / graph time tick が feet+frames
  - `[data-unit-feet]` click で `unit` が外れ既定 timecode へ戻る。修正前は project panel preview SVG が toolbar click を遮っていたが、`.pselect .thumb` の `position: relative` で解消
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 16mm(40 frames/foot)や 3-perf/2-perf など film stock の切替
- feet+frames の入力・編集
- drop-frame / NTSC timecode
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

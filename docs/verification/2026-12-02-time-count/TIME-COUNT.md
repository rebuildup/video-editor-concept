# Frame Count time unit

対象 SHA: `6f8594eb30d8e6713113e2cfbc1ec30af35051ed`

## 変更

- `mockups/app.html` の `TIME_UNIT` を `timecode / frames / count` に拡張し、`?unit=count` で frame count 表示にした。
- `axisLabel` / `graphTimeLabel` に count 分岐を追加し、ruler / graph / viewer timecode / statusbar / footer が同じ単位を使うようにした。
- toolbar に `Count` button を追加し、active / `aria-pressed` を `?unit=count` と同期した。
- status bar の aid に `Frame Count` を追加した。

## 証跡

- [app-composite-time-default.webp](app-composite-time-default.webp) — 既定では timecode 表示
- [app-composite-time-count.webp](app-composite-time-count.webp) — `?stage=composite&unit=count` で ruler / viewer / statusbar が frame count 表示

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定: ruler `0:00:00:00..0:00:04:00`、status/viewer `0:00:01:20`、Count 非 active、aid なし
  - `?unit=frames`: ruler `0f..120f`、status/viewer `50f`、aid `Frames`
  - `?unit=count`: ruler `00000..00120`、status/viewer `00050`、Count active / `aria-pressed=true`、aid `Frame Count`
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- Feet + Frames(film 尺)
- unit の localStorage 永続化
- frame count の開始 frame offset
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

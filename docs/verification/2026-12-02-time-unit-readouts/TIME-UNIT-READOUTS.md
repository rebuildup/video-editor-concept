# Time readout unit(timecode / frames)

対象 SHA: `718c0a8974affcbd8b027a45d9a8696b0afb4468`

## 変更

- `mockups/app.html` で `?unit=frames` のとき、viewer `.tc` / status bar `.num` / graph readout の時刻を frame 表記に揃えた。
- timecode 既定では従来どおり `h:mm:ss:ff` を維持する。
- keyframe title など詳細 tooltip の timecode 表記は今回の scope 外で据え置いた。

## 証跡

- [app-composite-timecode.webp](app-composite-timecode.webp) — 既定の timecode readout
- [app-composite-frames.webp](app-composite-frames.webp) — `?stage=composite&unit=frames` の frame readout
- [app-animate-timecode.webp](app-animate-timecode.webp) — Animate stage の既定 graph readout
- [app-animate-frames.webp](app-animate-frames.webp) — `?stage=animate&unit=frames` の graph readout

## 検証(同 SHA で実施)

- Playwright DOM 実測(`.tmp/check-readout.mts`)— PASS
  - 既定 composite / animate は viewer・status・graph readout が `0:00:01:20`
  - `?unit=frames` は viewer・status が `50f`、animate の graph readout も `50f`
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS(4 stage、rulerMajors / propValueX / tab 契約を維持)
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

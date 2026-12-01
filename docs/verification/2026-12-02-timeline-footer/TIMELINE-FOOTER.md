# Timeline footer

対象 SHA: `a1a6da76377fe999c881421cc2a71619fe16a4c5`

## 変更

- `mockups/app.html` の `tlCore` 末尾に `.tl-foot` を追加し、layers / graph / review の timeline で共通に表示する。
- `Frame Render Time: 13ms`、`Work Area` の in/out、`Duration` を `axisLabel` で表示する。`?unit=frames` では frame 表記になる。
- `mockups/css/ui.css` に `.tl-foot` の配置・mono 表記を追加した。

## 証跡

- [app-composite-timeline-footer.webp](app-composite-timeline-footer.webp) — 既定 timecode の footer
- [app-composite-timeline-footer-frames.webp](app-composite-timeline-footer-frames.webp) — `?stage=composite&unit=frames` の frame 表記

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - composite / animate とも `.tl-foot` = `Frame Render Time: 13ms` / `Work Area 0:00:00:12–0:00:03:06` / `Duration 0:00:04:00`
  - `?unit=frames` で `Work Area 12f–96f` / `Duration 120f`
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- footer の Layer Switches / Transfer Controls / In-Out-Duration-Stretch toggle の実動作
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

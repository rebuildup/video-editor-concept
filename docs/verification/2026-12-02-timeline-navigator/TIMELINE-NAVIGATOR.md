# Timeline navigator

対象 SHA: `352adb70f15a7173905066acc1a9bec914632ac2`

## 変更

- `mockups/app.html` に `?tnav=1` を追加した。既定は off。
- `tlCore` の ruler と time graph の間に `.tl-nav` strip を追加し、work area と playhead を time graph と同じ時刻モデル(`t2p`)で描く。layers / graph 両 mode で表示できる。
- toolbar に Navigator toggle を追加し、status bar の aid に `Navigator` を追加した。
- `mockups/icons.svg` に `i-nav`、`mockups/css/ui.css` に `.tl-nav` の配置・work area / playhead 表現を追加した。

## 証跡

- [app-composite-navigator-off.webp](app-composite-navigator-off.webp) — 既定では navigator なし
- [app-composite-navigator-on.webp](app-composite-navigator-on.webp) — `?stage=composite&tnav=1` で ruler と timeline の間に navigator を表示

## 検証(同 SHA で実施)

- Playwright DOM 実測(`.tmp/check-tnav.mts`)— PASS
  - 既定は `.tl-nav` なし、Navigator button 非 active、aid `Navigator` なし
  - `?tnav=1` で `.tl-nav` あり、work area は `left:10% / right:20%`、playhead は `left:41.6667%`(既定 playhead 1.68s は 30fps 量子化で 1.6667s)
  - `?stage=animate&tnav=1` の graph timeline でも同じ位置
  - Navigator toggle の click で `?tnav=1` / 解除を往復、pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- navigator 上での drag / zoom / pan
- comp duration と可視範囲が異なる長尺 comp の再現
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

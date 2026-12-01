# Timeline switches toggle

対象 SHA: `ab502a6e438604d4c1496acf0f599df8e61e87e6`

## 変更

- `mockups/app.html` に `?tlops=0` を追加し、timeline layer 行の `.ops`(eye / solo / lock)を非表示にする `TLOPS` / `.tl-no-ops` を追加した。
- timeline footer に `Switches` toggle button を追加し、active / `aria-pressed` を `?tlops=` と同期した。
- status bar の aid に `Switches Off` を追加した。
- `mockups/css/ui.css` に `.tl-no-ops .tl-row .head .ops { display: none; }` を追加した。

## 証跡

- [app-composite-timeline-switches.webp](app-composite-timeline-switches.webp) — 既定では layer 行の操作列が表示される
- [app-composite-timeline-switches-off.webp](app-composite-timeline-switches-off.webp) — `?stage=composite&tlops=0` で操作列が非表示

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定: `.ops` 表示、`[data-tlops]` active / `aria-pressed=true`、aid なし
  - `?tlops=0`: `.ops` 非表示(`display:none`)、`[data-tlops]` 非 active / `aria-pressed=false`、aid `Switches Off`、`.tl` に `tl-no-ops`
  - Switches button の click で `?tlops=0` を付与、pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- Transfer Controls / In-Out-Duration-Stretch / Toggle Modes の実列
- switch の永続化・shortcut
- ops の drag / 編集
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

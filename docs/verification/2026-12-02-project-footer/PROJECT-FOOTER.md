# Project panel footer

対象 SHA: `e971de21ab21fefcd84e309efed0438f51e2e0c0`

## 変更

- `mockups/app.html` の project panel `.panel-foot` を更新し、左に item count、右に `Preview: Fit` / `8 bpc` / flowchart button を置いた。
- `mockups/icons.svg` に `i-flow` を追加した。
- `mockups/css/ui.css` に `.panel-foot .spacer { flex: 1; }` を追加した。
- footer は常時表示(既定状態の一部)とし、URL param は増やしていない。

## 証跡

- [app-composite-project-footer.webp](app-composite-project-footer.webp) — project panel footer の既定表示

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - `.panel-foot` に `3 comps` / `4 items` / `Preview: Fit` / `8 bpc` と `Flowchart` button を確認
  - `.spacer` の computed `flex` は `1 1 0%`
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- flowchart button の実動作
- project panel の column header / sort / 複数選択
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

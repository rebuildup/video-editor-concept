# Tool hidden-tools triangles

対象 SHA: `3540ecb41e09e7881365b1ca947c1c6cea3c7f52`

## 変更

- `mockups/app.html` の toolgroup button に `has-tools` class を付け、hidden tools を持つ tool を示した。
- `?tools=0` で triangle を消せるようにした。status bar aid に `Tools Off` を追加した。
- `mockups/css/ui.css` に `.icon-btn` の `position: relative` と `.icon-btn.has-tools::after` の右下三角を追加した。

## 証跡

- [app-tools-default.webp](app-tools-default.webp) — 既定で tool button に triangle
- [app-tools-off.webp](app-tools-off.webp) — `?stage=composite&tools=0` で triangle 非表示 + `Tools Off`

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定: `.toolgroup .icon-btn.has-tools` が 6 件、`::after` が `border-top: 3px solid rgb(102,120,141)`、aid なし
  - `?tools=0`: `has-tools` 0 件、aid `Tools Off`
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- hidden tools の実際の展開 menu
- tool の追加・削除
- Tools panel の dock / group order
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

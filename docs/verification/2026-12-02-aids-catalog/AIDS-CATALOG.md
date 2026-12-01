# Aids menu catalog 標本 検証(Issue #297)

対象 SHA: branch `297`(base `release-0-1-0` @ `072cf60`)

## 変更

- `mockups/system.html` の menus 標本を 3 列 → 4 列にし、`toolbar ▸ Aids` 列を追加
  - app の `?aids` menu と同じ `.tmenu`/`.menu`/`.mitem`/`.check-slot` 構造
  - `Channel: R` と `Motion Path` を active 例として check 表示、Aids button は active
- `docs/concept/design-system.md` §5.4.5 Toolbar に規則を追記
  - toggle 群は `.tscroll` に収め stage seg を scroll 対象外の右端に固定
  - 頻度の低い viewer aid は `Aids` dropdown に集約、overlay・表示 mode は button のまま

## 検証結果

Playwright DOM 実測(`.tmp/check-aids-cat.mts`):

- `.taids-menu` の `.mitem` 7 個、check-slot 内 svg 2 個(Channel: R / Motion Path)
- label 一覧が app と一致(Lock Viewer / Channel: R / Region of Interest / Snapshot / Motion Path / Auto-Orient / Velocity Tangents)
- menu `display: block`(static 標本として常時表示)、列幅 371px
- pageerror 0
- `bun run check:geometry`: PASS / `mise run check`: PASS

## 証跡

- `cat-menus.webp` — menus 標本全体(1536×482)。4 列目に Aids menu

## 対象外

- app 側の動的挙動は #293 で検証済み
- 外部 visual-review、人間の受け入れレビュー

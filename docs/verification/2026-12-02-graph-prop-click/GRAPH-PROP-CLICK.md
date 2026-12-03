# Graph props クリック切替 検証(Issue #299)

対象 SHA: branch `299`(base `release-0-1-0` @ `92c1647`)

## 変更

- `?gprops=1` の `.gp` property 一覧をクリックで graph 対象プロパティ切替(`nav({prop:k})`)
- `.gp` に `cursor:pointer` と hover 色を追加
- **修正した既存不具合**: `.g-props` 行が `.g-plot` の絶対配置 SVG の下に敷かれており、pointer event を SVG が奪って row が一切クリック不能だった(描画も curve が透けて見える可能性があった)。`.g-props` に `position:relative; z-index:5; background:var(--bg-sunken)` を付け、plot の上の独立した band にした

## 検証結果

Playwright DOM 実測(`.tmp/check-gp.mts`):

- 初期: `.gp` 4 個、選択は `Scale`
- `Position Y` click → `?prop=positiony`、`.sel` が `Position Y`(値 `540px`)へ移動、`#sel-prop` dropdown も `positiony` に同期
- pageerror 0
- `bun run check:geometry`: PASS / `mise run check`: PASS

## 証跡

- `gp-sel.webp` — `?prop=positiony` で Position Y が選択表示された graph editor

## 対象外

- 複数プロパティの同時描画、catalog 標本、外部 visual-review、人間の受け入れレビュー

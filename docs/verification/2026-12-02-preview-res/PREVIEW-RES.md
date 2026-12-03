# Preview resolution 検証(Issue #287)

対象 SHA: branch `287`(base `release-0-1-0` @ `dfca3d0`)

## 変更

- `?vres=half|quarter|full` を追加。design-system.md §4.1 の「resolution を half/full/quarter に切り替えられる」規則を app 側へ実装
- authoring viewer の comp art のみに `vres-half`(blur .7px)/`vres-quarter`(blur 1.4px)を適用。overlay(path・guides・vsel・vtag)は sharp のまま
- toolbar `Res` cycler(Full → Half → Quarter → Full)、status aid `Half Res`/`Quarter Res`
- review / output preview は常に full

## 近似について

mockup では実際の低解像度ラスタライズ(描画→縮小→拡大)の代わりに CSS blur で近似している。blocky/pixelated な見え方ではなく soft な見え方になる点は既知の差分。pixel レベルの忠実度は未検証領域と同様に対象外。

## 検証結果

Playwright DOM 実測(`.tmp/check-vres.mts`):

| URL | viewer class | review | aid | comp art filter |
| --- | --- | --- | --- | --- |
| 既定 / `?vres=full` | なし | なし | なし | `none` |
| `?vres=half` | `vres-half` | なし | `Half Res` | `blur(0.7px)` |
| `?vres=quarter` | `vres-quarter` | なし | `Quarter Res` | `blur(1.4px)` |

- cycler: `full → half → quarter → full` を確認
- pageerror 0
- `bun run check:geometry`: PASS / `mise run check`: PASS
- quarter の WebP が full の約 64%(207KB vs 325KB)で描画差を裏付け

## 証跡

- `vres-full.webp` / `vres-half.webp` / `vres-quarter.webp` — 同一条件の 3 状態

## 対象外

- 実ラスタライズによる pixelated 表現、catalog 標本、外部 visual-review、人間の受け入れレビュー

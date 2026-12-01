# Path tangents 検証(Issue #279)

対象 SHA: branch `279`(base `release-0-1-0` @ `abcd353`)

## 変更

- `?vtan=1` で motion path overlay に速度 tangent を追加。`motionVec()`(auto-orient と同じ ±0.02s 数値微分)から各 keyframe の速度ベクトルを求め、方向に線分・長さを速度に比例させる
- hold(速度≈0)の keyframe には出さない。`?vtan=1` は path overlay も同時に描く
- toolbar `Tangents` toggle、status bar aid `Tangents`

## 検証結果

Playwright DOM 実測(`.tmp/check-vtan.mts`):

| URL | 結果 |
| --- | --- |
| `?vtan=1` | path + tangent 2 本(t=1.8, 2.6 の移動区間 keyframe。方向は +x/-y の対角)、aid/button active |
| `?vpath=1` | path のみ、tangent 0 |
| 既定 | overlay なし |

- pageerror 0
- `bun run check:geometry`: PASS

## 証跡

- `app-vpath.webp` — path のみ(比較基準)
- `app-vtan.webp` — `?vtan=1&aorient=1&t=2.2`(tangent + 回転の複合状態)

## 対象外

- spatial bezier handle 編集、tangent 長の調整、catalog 標本
- 外部 visual-review、人間の受け入れレビュー

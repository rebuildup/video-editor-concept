# Auto-orient along path 検証(Issue #277)

対象 SHA: branch `277`(base `release-0-1-0` @ `c559581`)

## 変更

- `?aorient=1` で `viewerXf` に `rot` を追加。PLAYHEAD_T での position / positiony の数値微分(±0.02s)から進行方向角を計算し、comp-art transform に `rotate()` を適用
- 速度がほぼ 0 の区間(hold)では `rotate(0)`
- `vselBox` を回転込みの 4 隅 bbox に更新 — 回転した layer に軸平行の選択枠を残さない
- toolbar `Orient` toggle(`i-rot` 再利用)、status bar aid `Auto-Orient`

## 検証結果

Playwright DOM 実測(`.tmp/check-aorient.mts`):

| URL | transform | 判定 |
| --- | --- | --- |
| `?aorient=1&t=2.2` | `rotate(-34.51)` | 移動区間(1.8–2.6s)の atan2(-137.5, 200)≈-34.5° と一致 |
| `?aorient=1&t=1.0` | `rotate(0)` | hold 区間で回転なし |
| 既定 | `rotate(0)` / aid なし | opt-in 状態 |

- pageerror 0
- `bun run check:geometry`: PASS

## 証跡

- `app-composite.webp` — 既定(基準)
- `app-aorient.webp` — `?aorient=1&t=2.2&vpath=1`(回転 + motion path の複合状態)

## 対象外

- keyframe ごとの orientation、bank/switch 計算、graph での角度編集
- catalog 標本
- 外部 visual-review、人間の受け入れレビュー

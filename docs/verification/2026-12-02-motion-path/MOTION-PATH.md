# Motion path + Position Y 検証(Issue #269)

対象 SHA: branch `269`(base `release-0-1-0` @ `76e5ba1`)

## 変更

- `GRAPH_PROPS` に `positiony`(Position Y、keyframe 4 点)を追加。graph editor の対象 property 選択に `Text — Title · Transform · Position Y` が現れる
- `viewerXf()` に `dy` を追加し、comp-art.js の transform を `translate(dx dy)` に拡張。Effect Controls / timeline prop row の Position 表示を `X, Y` 実値に更新
- `?vpath=1` で authoring viewer に motion path overlay を表示。Position X/Y の keyframe 時刻和集合を 0.05s 刻みで評価した polyline(comp 座標 SVG)+ keyframe dot 4 個 + playhead marker。primary view のみ、review / output preview には出さない
- toolbar に `Path` toggle(`i-path` icon 新規)、status bar aid `Motion Path`

## 検証結果

Playwright DOM 実測(`.tmp/check-vpath.mts` / `check-vpath2.mts`):

| 確認 | 結果 |
| --- | --- |
| 既定状態 | `.vpath` なし、aid なし、pageerror 0 |
| `?vpath=1` | polyline 114 points、key dot 4、playhead marker 1、aid `Motion Path`、button active |
| `?stage=review&vpath=1` | overlay 非表示(authoring のみ) |
| toolbar click | `?vpath=1` へ nav、overlay 出現 |
| `?stage=animate&prop=positiony` | select に Position Y、readout `Position Y 540px` |

- `bun run check:geometry`: PASS
- `mise run check`: PASS(vendored-skills-contract)

## 証跡

- `app-composite.webp` — 既定(変更なしの基準)
- `app-vpath.webp` — `?vpath=1`(path + key dots + playhead marker)
- `app-vpath-mid.webp` — `?vpath=1&t=2.6`(keyframe 時刻での marker 位置)
- `app-graph-positiony.webp` — `?stage=animate&prop=positiony`(Position Y graph)

## 対象外(未実施)

- spatial tangent / auto-orient / path ドラッグ編集、roving keyframes
- timeline prop row への Position Y 追加
- 外部 visual-review、人間の受け入れレビュー

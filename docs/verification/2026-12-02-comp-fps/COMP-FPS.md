# Comp frame rate 検証(Issue #303)

対象 SHA: branch `303`(base `release-0-1-0` @ `ee66108`)

## 変更

- `FPS` を `const FPS = 30` から `?fps=` 駆動に変更(`FPS_OPTS`: 23.976/24/25/29.97/30/59.94/60、既定 30)
- `tc`・`axisLabel`・`feetLabel`・`PLAYHEAD_T` の量子化は既に `FPS` 参照のため、frame 表示・timecode frame 部・playhead quantize が自動連動
- 表示 4 箇所を連動: statusbar `fps`・viewer `.res`・Preview panel Frame Rate・infoPanel Frame Rate
- Preview panel の Frame Rate を click で cycle(30 → 59.94 … → 30)

## 検証結果

Playwright DOM 実測(`.tmp/check-fps.mts`):

| URL | panel/info | statusbar | viewer res | viewer tc |
| --- | --- | --- | --- | --- |
| 既定 | 30 | `30 fps` | `· 30` | `0:00:01:20` |
| `?fps=24` | 24 | `24 fps` | `· 24` | `0:00:01:16`(ff が 24fps で変化) |
| `?fps=60&unit=frames` | 60 | `60 fps` | `· 60` | `101f`(1.68s×60) |

- Preview panel click: 30 → `?fps=59.94`(cycle)
- pageerror 0、geometry-check PASS、mise run check PASS

## 証跡

- `fps24.webp` — `?stage=review&fps=24`

## 対象外

- Composition Settings dialog、NTSC 変則(29.97 drop-frame)、catalog 標本、外部 visual-review、人間の受け入れレビュー

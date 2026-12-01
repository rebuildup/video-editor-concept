# Layer markers 検証(Issue #273)

対象 SHA: branch `273`(base `release-0-1-0` @ `93c62a1`)

## 変更

- `?lmarkers=1` で layer bar 上に layer marker を表示。`LAYER_MARKERS` データ 4 件(Text — Title / Shape — Lower Third / Footage — hero_001 / Audio — VO_take3)
- marker は bar 内相対位置 `(t - in) / (out - in)` で配置。keyframe diamond(8px・べた塗り)より小さい 6px・面持ちの diamond で「注釈」と「keyframe」を形で区別
- playhead snap 対象に marker 時刻を追加(LMARKERS 時のみ)
- toolbar `Layer Marks` toggle、status bar aid `Layer Markers`
- stretch のある layer は時間対応が潰れるため対象データに含めない

## 検証結果

Playwright DOM 実測(`.tmp/check-lmarkers.mts`):

| 確認 | 結果 |
| --- | --- |
| 既定 | `.lmark` 0 個 |
| `?lmarkers=1` | 4 個、title tooltip 4 種、aid/button active |
| 位置 | Title 21.43%、Lower Third 92.31%、hero 61.11%、VO 20% — いずれも `(t-in)/(out-in)` と一致 |
| toggle click | `?lmarkers` 除去で marker 消滅 |

- pageerror 0
- `bun run check:geometry`: PASS

## 証跡

- `app-composite.webp` — 既定(基準)
- `app-lmarkers.webp` — `?lmarkers=1`

## 対象外

- catalog 標本、marker の編集 UI(追加/削除/ドラッグ)、marker コメント本文の表示
- 外部 visual-review、人間の受け入れレビュー

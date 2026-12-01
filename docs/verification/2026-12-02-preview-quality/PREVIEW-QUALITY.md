# Preview quality 検証(Issue #281)

対象 SHA: branch `281`(base `release-0-1-0` @ `48e4ada`)

## 変更

- `?vq=draft|best` を追加。draft は comp art の finishing rect(grain・vignette)を描かない。`xf.fin` で comp-art.js に伝達
- status bar の `Quality:` 表記を param に連動(既定 `Best`。従来の固定 `Draft` 表記を実態に合わせて修正)
- draft 時に status bar aid `Draft` を表示
- catalog は xf 未指定のため従来どおり finishing あり

## 検証結果

Playwright DOM 実測(`.tmp/check-vq2.mts`):

| URL | grain rect | vig rect | Quality 表記 | aid |
| --- | --- | --- | --- | --- |
| 既定 / `?vq=best` | あり | あり | `Quality: Best` | なし |
| `?vq=draft` | なし | なし | `Quality: Draft` | `Draft` |

- pageerror 0
- `bun run check:geometry`: PASS
- draft の WebP が best の約半分(165KB vs 326KB)で、grain 除去による実際の描画差を裏付け

## 証跡

- `app-best.webp` — 既定(best、grain+vig あり)
- `app-draft.webp` — `?vq=draft`(finishing なし)

## 対象外

- preview resolution(half/quarter)の実効化、toolbar toggle、catalog 標本
- 外部 visual-review、人間の受け入れレビュー

# Preview panel state 検証(Issue #301)

対象 SHA: branch `301`(base `release-0-1-0` @ `b7dc0c2`)

## 変更

- Preview panel の `Resolution`/`Quality` を `VRES`/`VQ` に連動(従来は `Full`/`Draft` 固定で statusbar と矛盾)
- click で cycle(full→half→quarter→full / best↔draft)して `?vres=`/`?vq=` を更新

## 検証結果

Playwright DOM 実測(`.tmp/check-vpanel.mts`):

- 既定: panel `Full`/`Best` = statusbar `Quality: Best`
- `?vres=half&vq=draft`: panel `Half`/`Draft` = statusbar `Quality: Draft`
- click: `?vres=half` → `?vres=half&vq=draft` と param が正しく更新
- pageerror 0、geometry-check PASS、mise run check PASS

## 証跡

- `vpanel.webp` — `?vres=quarter&vq=draft` の Preview panel

## 対象外

- Frame Rate の編集、他 stage、外部 visual-review、人間の受け入れレビュー

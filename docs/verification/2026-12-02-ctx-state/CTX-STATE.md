# Viewer context menu state 検証(Issue #295)

対象 SHA: branch `295`(base `release-0-1-0` @ `722af1c`)

## 現象

viewer context menu の RESOLUTION section が `Full` 固定 `on:true` で `?vres=` の実状態を反映せず、`Show Snapshot` に on 状態がなく `?vsnap=1` と不整合だった。

## 変更

- `Full`/`Half`/`Quarter` の check を `VRES` に連動
- `Show Snapshot` の check を `VSNAP` に連動

## 検証結果

Playwright DOM 実測(`.tmp/check-ctxres.mts`、viewer を right-click して `.ck` の有無を確認):

| URL | Full | Half | Quarter | Show Snapshot |
| --- | --- | --- | --- | --- |
| 既定 | on | off | off | off |
| `?vres=half` | off | on | off | off |
| `?vres=quarter` | off | off | on | off |
| `?vsnap=1` | on | off | off | on |

- pageerror 0
- `bun run check:geometry`: PASS / `mise run check`: PASS

## 証跡

- `ctx-res.webp` — `?vres=half&vsnap=1` で menu 展開(Half と Show Snapshot に check)

## 対象外

- menu item の操作性(現状は表示仕様)、他 context menu、外部 visual-review、人間の受け入れレビュー

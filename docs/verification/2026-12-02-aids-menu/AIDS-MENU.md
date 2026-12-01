# Aids menu 検証(Issue #293)

対象 SHA: branch `293`(base `release-0-1-0` @ `eebc519`)

## 変更

- toolbar の viewer aid toggle 7 個(Lock / Channel / ROI / Snapshot / Path / Orient / Tangents)を `Aids` dropdown に集約
- 残る toolbar button: Guides / Grid / Markers / Layer Marks / Unit / Res / Navigator / Aids / Layout(overlay・表示 mode のみ)
- menu は graph Options と同じ `.menu`/`.mitem`/check-slot 構造。active な aid があれば Aids button を active 表示
- Channel は cycle item(off → R → G → B → A)で label に現在値を表示
- 既存の `?vlock` 等の param・statusbar aid はすべて維持

## 検証結果

Playwright DOM 実測(`.tmp/check-aids.mts`):

- 初期状態: `.tscroll` scroll=client=937(1600px で scroll 不要に)、seg 右端 1592、旧 button 0 個
- menu: 7 item、開閉・外側 click で close を確認
- `Motion Path` item → `?vpath=1`、statusbar aid `Motion Path`、button active、check mark 表示
- `Channel` item → `?vchan=r`(cycle 動作)
- pageerror 0
- `bun run check:geometry`: PASS / `mise run check`: PASS

## 証跡

- `aids-open.webp` — Aids menu 展開状態(`?vpath=1&vchan=r` で check 2 個 + button active)

## 対象外

- 残り button(Guides/Grid/Markers 等)のさらなる集約、catalog 標本、外部 visual-review、人間の受け入れレビュー

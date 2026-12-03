# Toolbar scroll container 検証(Issue #291)

対象 SHA: branch `291`(base `release-0-1-0` @ `68c7f7e`)

## 現象

viewport 1600×900 で stage seg(Composite/Animate/Finish/Review)が右にはみ出していた。`Finish` が x=1573–1622 で途中切れ、`Review` は viewport 外でクリック不能。`.toolbar` に overflow 指定がなく、toggle button の増加(`Res` 追加で約 60px)で再発した不具合。

## 変更

- toggle button 群(Guides〜Layout)を `.tscroll`(横 scroll container、scrollbar 非表示)に集約
- `.tscroll` は `flex:1; min-width:0` で残り幅を占め、stage seg は常に viewport 内の右端に固定
- `.tspacer` は `.tscroll` の flex に置き換わったため削除

## 検証結果

Playwright DOM 実測(`.tmp/check-tscroll.mts`):

| viewport | seg 右端 | Review 右端 | tscroll scroll/client | seg 全 button 表示 |
| --- | --- | --- | --- | --- |
| 1600 | 1592 | 1591 | 1023 / 937(scroll あり) | 全て表示 |
| 1440 | 1432 | 1431 | 1023 / 777 | 全て表示 |
| 1280 | 1272 | 1271 | 1023 / 617 | 全て表示 |

- pageerror 0
- `bun run check:geometry`: PASS / `mise run check`: PASS

## 証跡

- `toolbar.webp` — toolbar 全体(1600×40)。seg が右端に収まっている

## 残課題

- 1600px でも toggle 群の末尾(Layout 等)は scroll が必要。恒久的には toggle の menu 集約(comp tab の panel-menu パターン)が情報設計として望ましい。別 Issue 候補
- ruler の最終 tick label が右端で 1px はみ出す(note、実害なし)
- 外部 visual-review、人間の受け入れレビュー

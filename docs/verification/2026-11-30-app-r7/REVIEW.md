# Review — r7(2026-11-30)

Issue #64 の独立画像レビュー。**このラウンドの指摘が次の r8 の修正対象**。

## 対象

`docs/concept/design-system.md` §5.4〜§5.6 を正本とする構造契約に対して、
`mockups/` の各画面を独立 reviewer が評価したもの。撮影は 1600×900 の 1x。

## verdict

| 対象 | verdict | 指摘数 |
| --- | --- | --- |
| app-composite | request-changes | 1 confirmed + 8 needs-verification / suggestion |
| app-animate | request-changes | 2 confirmed + 3 needs-verification |
| app-finish | request-changes | 5 |
| app-review | approve | 2 |
| index | approve | 4 |
| system | request-changes | 1 major + 5 |

## このラウンドで判明したこと

**1. 1x の撮影では、9〜11px の文字は判読の限界にある。**
`Blurrieness` という誤字の指摘は実際は `Blurriness` であり、
「窓端で切れている」という指摘も DOM 実測では cell の右端は 1592px(窓端から 8px の余白)で
溢出していなかった。**文字列・pixel 位置に関する指摘は、受け取った時点で実測して裏を取る**
必要のあると分かった。

**2. 実際に見つかった欠陥も、受信側の目では見逃されていた。**
Review ステージが 1 つの panel に 2 本の tab strip を持ち、
同じ `Info` タブが二重に並んでいた。目視では「右カラムに情報があること」しか見えず、
構造の重複には気づかなかった。独立 reviewer がこれを指摘した。

**3. 指摘の質は「確度」を持つべきである。**
r7 の spec には確度の notion がなかったため、推測が defect として報告された。
r8 では spec に判読限界の記述と `confirmed` / `needs-verification` の区別を入れた。

## 反映

反映の内容と、誤検出として記録した指摘は
`docs/verification/2026-11-30-app-r8/REVIEW.md` にまとめる。

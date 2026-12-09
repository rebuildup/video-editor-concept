# AI Slop review spec — rendered UI images

対象は render 済み UI の実画像(スクリーンショット)。DOM/CSS の契約適合ではなく、
**見た目としての造形品質**を独立に評価し、AI 生成 UI に典型的な「Slop」パターンを抽出する。

## 評価の前提

- 対象はプロ向け映像編集コンセプト(mockup)。密度・情報量は品質であり、余白の多さ自体は減点しない
- 「動くもの」「実際のソフトウェア」を目指す。marketing page の美学(ヒーロー、大見出し、絵文字、gradient mesh)は対象外
- 機能・情報設計は維持する。指摘は造形・面構成・整列・タイポグラフィ・色の使い方に限定する

## Slop パターン(検出対象)

1. **hairline box の乱用**: 意味のない四辺枠・区切り線で面を囲む。グループ化は surface・余白・階層で行うべき場所に罫線を引いている
2. **均一 grid / カード化**: 全要素を同じ角丸カードに詰め、視覚階層が flatten されている
3. **装飾のための装飾**: 機能を持たない gradient・shadow・glow・glass・blur・pill の多用
4. **typography の AI 臭**: 全見出しの letter-spacing 広め・uppercase 乱用・font-weight の階層が弱い・行長/行間の機械的な均一さ
5. **color の無自覚さ**: 意味を持たない色の使用、accent の分散、コントラスト不足の tertiary ink の多用、状態色と装飾色の混同
6. **整列の甘さ**: baseline 不揃い、optical center と mathematical center の混同、端数 px のずれ、列の途切れ
7. **icon/label の不統一**: stroke 幅・サイズ・視覚重量の不揃い、label と icon の baseline ずれ
8. **密度の均一さ**: 情報の重要度に関わらず全行が同じ visual weight を持ち、スキャン導線がない
9. **placeholder 感**: 「ダミー」「サンプル」「lorem」的な中身、意味を持たない繰り返し要素、generated-looking なダミーデータ
10. **state の未設計**: hover/selected/disabled/empty の区別がなく、UI が「one-state の画像」に見える
11. **baseline 情報の意図しない省略・途切れ**: 一覧の識別に必要な名前等が既定幅で読めず、文字が途中で切れる。省略を許す場合でも全文への明示経路(tooltip・詳細・開示)が見えない
12. **装飾的 fade/mask による内容の隠蔽**: scroll 可能な領域の端を gradient で暗く薄め、末尾の行・操作・文字を視認不能にする。scroll 自体は許容だが、内容が「届く」のではなく「見えない」状態は欠陥

## 判定ルール

- `defects`: 視覚的に確認できる具体的問題。severity は blocker(使用を阻害)/major(品質を明確に損なう)/minor(改善余地)
- `suggestions`: 非ブロッキングの改善案
- 造形上の問題は領域(area)と証拠(evidence: 何がどこに見えるか)を必ず書く
- 「契約に違反」は defect ではない。見た目の問題だけを報告する
- 不確かなものは suggestions に落とす

## 出力

```json
{"image":"<name>","verdict":"approve"|"request-changes","slop_findings":[{"severity":"major|minor","pattern":"<slop pattern name>","area":"<region>","finding":"...","evidence":"..."}],"suggestions":["..."],"summary":"..."}
```

# r12 プロツール比較評価 — STRATA vs 実制作環境 baseline

対象: `docs/verification/2026-11-30-app-r12/`(@ 71fa593 撮影、layer 名修正は @ 8b459ab で別途反映)
比較基準: `docs/research/pro-tool-ui-baseline.md`(AE / Figma / Blender / Cavalry の公式ドキュメント・公式 screenshot 由来の構造ルール)

この評価は baseline の構造ルールに対する適合を述べる。pixel 値の模倣ではなく「プロ環境で確立した情報設計の下限」を満たすかを見る。

## 適合している構造

| baseline のルール | STRATA の対応 | 判定 |
| --- | --- | --- |
| AE property row: stopwatch 左・label 左・値は右端固定幅スロット・値は強調色 | `--prop-value-w:88px` の固定スロット、`.p-value.keyed` で keyframe 化 property を強調 | 適合 |
| AE timeline: layer 列群(eye/solo/lock/shy)+ type icon + name、右に time graph | head 列に twirl/ticon/lname/ops 6 列、track 列に layer bar + kfd。group/prop の下位行は `--tl-row-h-sub` で薄く階層化 | 適合(ops 列の内訳は AE の A/V Features + Switches を1列に集約した簡略形) |
| AE graph editor: value/speed 2 mode、keyframe shape が補間を示す | `?gmode=value|speed`、`.gpt.bezier/.hold` marker、speed mode の readout `UNIT/s` | 適合(speed graph の direction handle は未実装 — 概念範囲として許容かは要判断) |
| Figma property panel: section ごとの disclosure、値は右寄せ | `.section`/`.s-head`/`.s-body`、Effect Controls の Transform/Masks/Text 構造 | 適合 |
| keyframe は diamond、選択は強調 | `.kfd` diamond + `.sel`、prop 行に現在値を同居(#86) | 適合 |
| work area は ruler 上の帯、playhead は縦線+上端 marker | `.workarea` + `.playhead`(ruler・track 両方) | 適合 |

## 意図的な差異(模倣しない判断)

- **viewer の timecode/resolution は viewer 内 overlay**。AE は comp bottom bar 右端 + lower-left magnification に置く。STRATA の overlay は「viewer が領域いっぱいに広がる」構造の帰結で、panel chrome を持たない設計。baseline も「comp viewer 右上の情報オーバーレイは AE 由来ではない」と注意しており、STRATA は右上ではなく右下/左上に分散させている — 独自判断として維持
- **ops 列は 1 列 6 icon に集約**。AE は A/V Features 列 + Switches 列 + Parent dropdown の複数列。情報密度優先の判断だが、「列の意味」が icon のみでは初見で読みにくい面は残る
- **layer 名は種別接頭辞を表示しない**(#94)。AE も type icon で種別を示し名前は素の名前 — baseline と整合

## 未達・残課題(baseline に照らして)

1. **graph の色と layer の対応**: AE は graph の色を layer outline 色と一致させる。STRATA の graph は accent 単色で、複数 property 同時表示の識別性がない(現状は単一 property のみ)
2. **snap の視覚化**: AE は吸着時 orange line。STRATA に snap 表示なし
3. **interpolation の種類**: linear/bezier/hold の3種。AE の spatial interpolation・easy ease・roving keyframes 等は範囲外としているが、概念の深さとしては「時間軸の質」を語るには薄い可能性
4. **speed graph の direction handle**: mode はあるが handle 操作の表現がない
5. **列モデルの明示**: ops 列の各 icon の意味を tooltip なしで読むには学習が要る。列 header 的な affordance はない
6. **catalog の複合コンポーネント section が薄い**(property-row と effect-header のみ)。design-system.md が挙げる dock layout・tabbed panel・toolbar cluster・menu bar は primitives 側に置かれており、分類の実態と正本の記述がずれている → design-system.md の一覧を実配置に同期して解消(分類の再編は見送り)

## 判定

情報設計の**骨格**(property row の固定値スロット、layer/prop/kf の行階層、graph の value/speed、work area/playhead)はプロ baseline の構造ルールを満たす。残る差は「操作の深さ」(snap・direction handle・補間の種類)と「状態の豊かさ」(graph の layer 色対応・列 affordance)に集中しており、これらは実装エンジンではなく概念表現の深化として扱える。

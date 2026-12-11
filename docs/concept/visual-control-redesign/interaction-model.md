# 制御体系 — semantic slots / control family / states

対象は FR-03 と FR-04。[Modular foundation](../modular-foundation/spec.md) の MF-01〜05/07/11 が追加契約となる。以下の具体的な slot 配置は比較元であり、値の意味・整列・可読性を保持して変更できる。ここで決めるのは、値を持つ操作と一般の操作を「意味の slot」と「操作の族」で整理し、状態を一貫して読める契約である。採用した theme・topology への反映と design-system 正本への昇格は T05 で行い、この文書はその入力とする。

## 1. 設計単位

- **control family**: 部品の見た目ではなく、操作が何を決めるかで分けた制御の族。button、select、数値入力のような primitive を、action / choice / value / disclosure / time の意味へ対応付ける。
- **semantic slot**: family の内部で、情報と操作の位置を意味で分けた領域。値を持つ制御では `label / affix / primary value / unit / secondary value / aux / status` を基本にする。
- **state**: 同じ control が取りうる状態。pointer・keyboard・focus・disclosure を含め、selected・pressed・keyed・read-only を混ぜない。

## 2. State の語彙

| state | 意味 | 使ってよい信号 | 使わない信号 |
| --- | --- | --- | --- |
| default | 操作可能で未選択・未編集 | 面・文字・必要最小限の境界 | 選択色、操作済みの強調 |
| hover | pointer が対象上にある | 面の明度差、cursor、必要な tooltip | 選択・focus と同じ色面 |
| pressed | 押下中 | 一段沈む面、微小な scale | selected の面 |
| selected | 現在の対象・モード・値 | 対象の面・明度・輪郭、状態色 | pressed の沈み、装飾的な四辺枠 |
| disabled | 今は操作できない | `--ink-disabled`、低い面、cursor | hover/pressed の反応、read-only と同じ見た目 |
| focus-visible | keyboard focus がある | 内側 2px の focus ring | selected の色、hover の面 |
| keyed | keyframe を持つデータ状態 | key icon、必要なら値面の弱い tint | selected、pressed、error |
| read-only | 値は表示するが編集しない | 枠なしの文字、secondary ink | 編集 affordance、hover 面、keyframe icon |
| error | 入力・状態が不正 | danger の境界と必要な message | disabled の沈みだけ |
| open / disclosed | menu・section・detail を開いている | 開いた面、chevron の向き、`aria-expanded` | hover だけに依存する表示 |
| unavailable (`na`) | その操作が対象に適用されない | 沈んだ icon、説明可能な title | disabled と同じ操作不能の理由 |

状態は直交して扱う。たとえば `keyed` はデータの状態であり、`selected` や `focus` を意味しない。`disabled` は操作不能であり、`read-only` の値表示とは別である。

## 3. Control families

| family | 操作の意味 | 代表 primitive | 必須 slot / 状態 | 主な違い |
| --- | --- | --- | --- | --- |
| action | commit・cancel・destructive・queue などを起こす | Button (`primary` / default / `ghost` / `danger`) | label、size、default/hover/pressed/disabled/focus、必要なら icon | destructive は色でなく意味と確認経路で示す。primary は画面の主操作に限る |
| toggle / tool | mode・tool・表示状態を切り替える | IconButton、ToolButton、Switch、Checkbox | icon/label、active、disabled、`aria-pressed`、group の文脈 | active は「今の mode」であり、選択行の selected とは別の面・意味を持つ |
| choice | 候補から 1 つまたは複数を選ぶ | Select、SegmentedControl、Checkbox、Radio | current value、open/closed、disabled、error | 排他選択は segmented/radio、連続量や長い候補は select。hover だけで開かない |
| numeric value | 単位つきの量を編集・表示する | NumberInput、Slider+Number、`pv-num`、`pv-e` | label、affix、value、unit、aux、keyed/read-only/error | 値・単位・補助操作を分け、桁・単位・符号で位置を動かさない |
| vector value | 2D/3D の軸別の量を編集する | `pv-vec`、`pv-v`、`pv-link` | label、affix、X/Y slot、unit、link aux、keyed/read-only | X/Y は独立した scrub 面。link は Y slot 内の aux で、列位置を変えない |
| color / text value | 色や文字列を編集する | `pv-color`、`pv-text`、TextInput、ColorSwatch | label、affix、swatch/hex/text、aux、keyed/read-only/error | 色は swatch を主、hex を従、eyedropper は aux。文字列は等幅にしない |
| disclosure / navigation | 内容や詳細を開く、対象を切り替える | Section twirl、TabStrip、Tab、Menu、Popover、Tooltip | open/closed、active、focus、disabled、`aria-expanded`/`aria-selected` | hover 専用の開示を置かない。keyboard focus と明示操作で到達できる |
| time / transport | playhead・frame・work area・再生を扱う | Transport buttons、TimeRuler、Playhead、WorkAreaBar | current time、selection、in/out、unit、read-out の重複禁止 | 時刻は 1 つの time model から導き、表示は用途別に置く |
| layer state | layer の表示・solo・lock・shy・parent・matte を扱う | timeline ops、`opcol`、context menu | on/off、active、na、disabled、group の意味 | `on` は状態、`na` は適用外、`disabled` は操作不能。三者を混ぜない |

## 4. Semantic slots

値を持つ制御は、見た目の primitive に先立って slot を決める。slot は「そこに何の意味があるか」を示し、幅や装飾を固定するためのものではない。

| slot | 内容 | 規則 |
| --- | --- | --- |
| `label` | property 名、対象名、group 名 | 省略は意味を失う長さだけ。全文へ到達する経路を残す。slot の有無で値の基準を動かさない |
| `affix` | keyframe、link、sync、mode など値の前に置く状態・関係 | 固定幅の状態 slot。keyframe は keyed/keyable/non-target の 3 状態。link・sync は値ではなく関係の表示 |
| `primary value` | 編集または表示する主値 | 数値は tabular mono、色は swatch+hex、選択は label+chevron、文字列は sans。単位は分離する |
| `unit` | px、%、°、dB、frames、秒など | 値の一部として読めるが、桁揃えの対象は数値側。unit の有無で primary value の右端を動かさない |
| `secondary value` | X/Y のもう一方、min/max、比率、補助の読み取り | primary と同じ alignment group では対応する位置へ置く。別の意味なら別 group とする |
| `aux` | eyedropper、reset、chevron、slider、開示 button | 値の操作を補助する。primary value と重ねず、hover/focus/選択で意味が変わらない |
| `status` | error、keyed、read-only、progress | 値の枠を増やして示さない。必要な場合だけ message または状態 icon を添える |

整列の単位は「操作面」である。同じ `.pg-rows`・section・panel・catalog specimen の中では、対応する slot の x と trailing edge を揃える。任意要素の有無で基準点を動かさない。意味の違う操作群を無理に同じ幅へ押し込めず、group を分ける場合はその理由を layout mode として明示する。

## 5. 旧規約との差分

| 旧来の規約・実装 | 新しい契約 | 理由 |
| --- | --- | --- |
| `.prop` を固定 3 列 grid とし、value 列を全行で同じ幅にする | semantic slot を持つ行へ移し、同じ alignment group 内で slot の対応を揃える | 単位・link・keyframe の有無で値がずれる問題を、固定幅ではなく slot の意味で解く |
| `.p-value` が常に sunken well と border を持つ | 静止時は枠なしの値面。編集可能な値だけが hover/focus または static editable affordance で操作面を示す | 値の反復する黒い矩形を減らし、read-only と editable を形で区別する |
| `.p-stopwatch` を行左端の固定 affordance として扱う | `affix` slot として label の直後・value の直前に置き、keyed/keyable/non-target を区別する | keyframe の対応を値へ近づけ、配置を状態で変えない |
| 数値・単位・link・補助 icon が値文字列へ混在する | primary value・unit・aux を分離し、`pv-num`/`pv-vec`/`pv-color`/`pv-choice`/`pv-text`/`pv-read` で型を示す | 桁・単位・同期の有無で位置がずれないようにする |
| link・sync を単なる icon で示し、方向や対象が曖昧 | `affix`/`aux` slot に関係の種類を限定し、X/Y・比率・参照を区別できる名前と状態を持たせる | 同じ link icon に複数の意味を持たせない |
| disabled・active・selected・focus を部品ごとに個別実装する | §2 の state vocabulary と family ごとの必須状態へ統一する | 同じ意味の状態が画面ごとに違う見た目にならないようにする |
| hover だけで menu・detail・補助操作を開く | disclosure は keyboard focus と明示操作でも到達できる。hover は補助に留める | pointer 以外の操作経路を失わない |
| tab・section・menu の active/open を下線・色だけで示すことがある | active/open は面・輪郭・chevron・`aria-*` で示し、focus とは別状態にする | 選択と focus、open と hover を混同しない |

## 6. Catalog specimens と fixture policy

`mockups/system.html` に `control families — semantic slots / states` を追加し、次を標本化する。

- semantic slot 標本: `label / affix / primary value / unit / secondary value / aux / status` を持つ行を、keyed・keyable・read-only・editable・unit あり・vector・choice・text の組合せで並べる。
- state 標本: action・toggle/tool・choice・value・disclosure の既定、active、disabled、error、focus、open を、pointer/keyboard で到達できる実要素として置く。hover/pressed は静的画像に写らないため、実画面の操作状態と catalog の static state を分けて証拠化する。

T06 へ渡す fixture policy は次の通り。

- FR-03 の組合せ: 単位なし / px / % / ° / dB、正負・桁数、1D / 2D / 3D 相当、sync on / off / なし、keyed / keyable / non-target、read-only / editable、label 長短・なし、prefix / suffix 有無を最低 1 組ずつ含める。
- FR-04 の状態: default / hover / pressed / selected / disabled / focus-visible / keyed / read-only / error / open / unavailable を、family ごとに必要な範囲で再現する。
- 負例: suffix や link の出現で数値が動く、read-only に編集 affordance が出る、hover だけで disclosure が開く、selected と pressed が同じ面になる、を注入して検出器が拒否することを確認する。
- 証拠: 同じ fixture・viewport・DPR・font・zoom で before/after を撮り、DOM geometry と実画像の両方へ対応付ける。未実施の状態は PASS にしない。

## 7. Evidence mapping

| 要求 | この文書・標本が示すもの | T05/T06 へ残すもの |
| --- | --- | --- |
| FR-03 | semantic slot の定義、alignment group の規則、catalog の slot 標本、fixture policy | 全 Inspector/Timeline/catalog での slot 適用、旧固定 grid 契約の更新 |
| FR-04 | control family の分類、state vocabulary、family ごとの必須状態、旧規約との差分、catalog の state 標本 | 全画面への適用、pointer/keyboard/focus/disclosure の実操作確認、検出器の負例 |

## 8. 非目標

- 最終 theme・topology の採用、FR-05〜FR-10 の情報配置・時間表示・layer controls 再設計。
- app 画面への実装適用。T03 は契約と catalog 標本を決め、適用は採用案の確定後に行う。
- 新しい機能・将来構想の実装。FC-01〜FC-13 は別設計の要求として保持する。
- hover 専用の disclosure、装飾的な四辺枠、意味のない同幅化。

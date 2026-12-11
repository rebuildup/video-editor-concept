# 意味モデル・制作方法統合案の比較(D02)

[Unified production spec](spec.md) の UP-01〜07 と [scenario.md](scenario.md) の fixture(F1〜F7)を使い、制作方法を横断する project の意味モデル候補を比較する。命名・最終 topology・track/layer model/API はここでは固定せず、比較の結果と残る未決を記録する。採否の確定は D03 の実寸証拠を経て D04 の ADR で行う(SA-02)。

## 分解: モデルが決めなければならないこと

UP-01〜07 を fixture に落とすと、意味モデルは次の 4 層を別々に決める必要がある。層ごとに独立に比較する。

1. **object 層**: asset / sequence / comp / clip / layer / track / device / variable をどういう存在として区別するか。
2. **time 層**: source 時間・sequence 時間・comp 内時刻・拍/小節・automation 時間の正本と変換。
3. **reference 層**: matte・parent・変数 binding・send/return・同期をどう表現し、scope(定義/instance)と有効性をどう持つか。
4. **view 層**: 同じ object を編集面(clip/track)・合成面(layer/canvas)・信号面(routing)・値面(variables)でどう投影するか。

## 候補

### 案A: 二世界 + nest の橋(Premiere/AE 型の延長)

sequence/track/clip の編集世界と comp/layer の合成世界を別 model とし、nest を唯一の接続点にする。

- **利点**: 各世界の不変条件が局所で済む。既存製品の mental model に近く学習コストが低い。
- **欠点**: nest がまさに断絶点になる。clip↔layer の変換で time stretch/remap・audio・選択・ID の意味が落ちる(Premiere→AE で実証済みの失敗)。F1(nest 時間)・F5(時間系)・O6(trim の往復)で負例を量産する。変数・matte・routing を両世界に重複定義することになり、UP-05/07 の「同じ project で扱う」要求を構造的に満たせない。
- **判定**: UP-01 の「別モードに移ると複製・再入力・書出が必須」を解消できない。却下候補。

> **D02-01 レビュー対応**: 「案Aをわざと断絶させた比較対象にしない」という指摘を受け、案Aを共有 identity/参照を持つ二世界として再検討した。その場合でも clip/track→layer/comp の双方向写像規則・nest 境界での time/選択/parameter 保存の証明が必要になり、F1/F5 の負例は構造の断絶ではなく変換規則の複雑さとして残る。つまり案B が優位なのは「写像規則を一つの graph 上の containment edge に集約できる」点であり、案A非断絶版の利点(編集/合成で見え方が違う)は案Bの view 投影で回収する判断を維持する。

### 案B: 単一 object graph + capability 役割 + view 投影

project 内の全ての制作対象を一つの graph の node とし、種類は class ではなく **役割(capability の組)** で区別する。view は graph の投影であり、データ変換を伴わない。

- object: 全 node が安定 ID・任意の時間 extent(source↔local の写像)・任意の空間 extent・parameter 集(MF-01 の型付き契約)を持つ。clip は「時間参照役」、layer は「空間+時間役」、track は「順序/グループ制約役」、comp/sequence は「container 役」、device は「信号処理役」、variable は「値定義役」。役割は排他でなく組み合わせ可能(例: nest された comp instance は clip 役と layer 役を同時に持つ)。
- time: project master clock(frame)を正本とし、container ごとの local time と media source time を写像で結ぶ。拍/小節は tempo map による注釈層で frame へ変換可能な別表現。automation/envelope は所属 container の local time で評価。
- reference: matte・parent・変数 binding・send/return・同期を**型付き edge**として一級市民化。edge は方向・scope(definition/instance)・有効性規則を持ち、暗黙参照(「隣のレイヤー」)を禁止。
- view: 編集投影(track×clip 行列)、合成投影(layer stack+canvas)、信号投影(routing graph)、値投影(variable manager)は同じ graph を読む。shared time/selection は project 状態、zoom/scroll/camera は view-local。

- **利点**: nest は「変換」でなく「containment edge」であり、ID・選択・時刻・parameter が境界を越えて保存される。F1〜F7 全てに構造的な答えを持つ。MF-06 の独立 module 追加と相性が良い(新しい役割=capability 宣言、view=投影追加)。
- **欠点**: 「全てが node」に見える抽象化の罠。役割語彙が増えすぎると結局「種類の多い row」に退化する。UI が役割の組合せをどう「編集らしく/合成らしく」見せるかは view 層の設計に全負荷がかかる。実装複雑度は案A より高い。
- **判定**: fixture への適合性は最高。抽象化リスクは D03 の実寸 mockup で「役割が増えても画面が破綻しないか」を検証して判定する。

### 案C: node は一種類、投影だけが複数(純 Ableton 型)

object を完全に均質化し、clip/layer/track の区別を view の並べ方だけで表現する。

- **利点**: model が最小。view の自由度が最大。
- **欠点**: 「clip には trim があり layer には transform がある」という操作意味論の差を view に押し付けると、投影が事実上の第二 model になる。UP-02 の matte・UP-03 の containment のような「対象の性質」は view ではなく model の問題。均質 node では「この node は時間を持つか/空間を持つか」の判定が暗黙化し、F4 の containment 混同を助長する。
- **判定**: model の単純さと引き換えに、意味の多くを view 側へ逃がす案Bの劣化版。単独では不採用。ただし「役割を capability の束として最小語彙で保つ」点は案Bへ部分採用する。

## fixture による比較

| Fixture | 案A | 案B | 案C |
| --- | --- | --- | --- |
| F1 nest 時間 | 変換点で意味が落ちる(実証済み失敗) | containment + local time 写像で定義可能 | 書けるが「誰が時間を持つか」が暗黙 |
| F2 matte 越境 | comp 間参照の規則が世界ごとに必要 | 型付き edge + scope/有効性で統一的に扱える | edge は書けるが対象の空間性が不明瞭 |
| F3 変数伝播 | 変数を両世界へ二重定義するか片方に限定するかの分岐が出る | binding edge の scope(definition/instance)で一貫 | 書けるが override の意味が view 依存になる |
| F4 containment | parent/group/folder/nest が別操作系で混同しやすい | containment/parent/bind を別 edge 型に分離すれば区別可能 | 全て「並び」の違いに見え区別が消える |
| F5 時間系 | 世界ごとに timebase が違い変換が必要 | master/local/source の写像で統一、拍は注釈層 | node が時間を持つかの判定が暗黙 |
| F6 audio routing | 編集世界に routing 概念がなく後付けになる | route edge として映像の参照と同型に扱える | 書けるが信号の向きが view 依存 |
| F7 4K 同時状態 | view が別 model を読むため状態同期が複雑 | shared project state + view-local state の分離が明確 | 同じが、対象の性質が弱い |

## 推奨(暫定)

**案B を基盤とし、案C の「役割=capability の束」の語彙節約を取り込む。** すなわち:

- object は一つの graph、node の種類は固定 enum ではなく capability の宣言で表す。ただし語彙は「時間参照/空間変換/信号処理/値定義/容器/整理」の 6 役割程度に絞り、増殖を禁じる。
- clip と layer は別 class ではなく「時間参照役±空間変換役」の組合せとして扱い、nest は containment edge。これにより UP-01 の往復で ID/選択/時刻が保存される。
- 参照は matte/parent/binding/route/sync の型付き edge に統一し、「暗黙の隣接参照」を禁止する。これが UP-02/03/05/07 を一つの原則で貫く。
- 時間は master frame clock + container local + source の写像、拍/小節は変換可能な注釈層。
- view は投影であり、同じ node が編集面/合成面/信号面/値面に別の見え方をする。これが UP-08 の複数 workspace と SA-01 の cross-surface 伝播を支える。

この推奨は fixture 上の構造的優位に基づく暫定判断であり、**D03 の実寸 mockup で「役割の組合せが画面上で破綻しないか」「投影の切替が制作方法の切替として自然か」を検証してから D04 の ADR で確定する**。案A の「編集と合成で見え方が違う」という利点は、案Bでも view 投影の違いとして回収できると判断したが、実画面で確認する。

> **D04 確定**: [ADR-0010](../../adr/ADR-0010.md) で案B を採用した。workspace 側の決定(固定 mode を採用せず対象・文脈・配置を合成する)も同 ADR が正本。

## 残る未決(D03/D04 へ)

- 役割語彙の確定(6 役割で UP-01〜07 を全て表せるか、fixture で検証)。
- clip/track の「順序・重なり・gap・transition」を capability でどう表すか(案B では track=順序制約役だが、transition は edge か node か)。
- 変数の time-varying 値(FC-13: keyframe/automation との関係)を binding edge の評価規則としてどう定義するか。
- 複数 view での「編集中の投影」の優先順位と、playhead/selection の shared 範囲(F7 の実測が必要)。
- 命名: clip/layer/track/comp/sequence の利用者向け呼称を役割語彙とどう対応付けるか。

## FC 台帳との接続(UP-10 の先行記録)

| FC | 本比較での扱い |
| --- | --- |
| FC-02 comp/layer | 案B の空間+時間役として包含 |
| FC-03 group/hierarchy/nest | containment/parent を別 edge 型に分離する設計で対応 |
| FC-07 effect scope | signal 役 + route edge の scope で対応 |
| FC-08 時間座標 | time 層の写像設計に直結、F5 fixture |
| FC-12 value/speed graph | view 投影の一種として後続設計へ |
| FC-13 依存/同期 | binding/parent/sync の edge 型分離で対応 |
| FC-01/04/05/06/09/10/11 | D03 の workspace/視覚設計で扱う。ここでは model への影響のみ記録 |

FC-01〜13 の UP 対応・証跡 status の完全な台帳は [fc-ledger.md](fc-ledger.md) を正本とする。

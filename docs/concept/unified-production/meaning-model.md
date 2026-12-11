# 意味モデル・制作方法統合案の比較(D02)

[Unified production spec](spec.md) の UP-01〜07 と [scenario.md](scenario.md) の fixture(F1〜F7)を使い、制作方法を横断する project の意味モデル候補を比較する。命名・最終 topology・track/layer model/API はここでは固定しない。採否は #459 の F1〜F7 実行契約比較([meaning-contract.md](meaning-contract.md))で**案B を採用**と決定した(ADR-0010 決定1)。SA-05 owner acceptance は別途保留。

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

> **D02-01 / U05 レビュー対応**: 「案Aをわざと断絶させた比較対象にしない」という指摘を受け、案Aを**共有 identity/参照を持つ非断絶の二世界**として再検討する。非断絶版では clip/track→layer/comp の双方向写像規則・nest 境界での time/選択/parameter 保存の証明が必要になり、F1/F5 の負例は構造の断絶ではなく**変換規則の複雑さ**として残る。つまり案B が優位なのは「写像規則を一つの graph 上の containment edge に集約できる」点であり、案A非断絶版の利点(編集/合成で見え方が違う)は案Bの view 投影で回収する**仮説**に留まる。静止画はこの仮説の証拠にならず、F1〜F7 の具体例での契約比較が必要(U05)。

### 案B: 単一 object graph + capability 役割 + view 投影

project 内の全ての制作対象を一つの graph の node とし、種類は class ではなく **役割(capability の組)** で区別する。view は graph の投影であり、データ変換を伴わない。

- object: 全 node が安定 ID・任意の時間 extent(source↔local の写像)・任意の空間 extent・parameter 集(MF-01 の型付き契約)を持つ。clip は「時間参照役」、layer は「空間+時間役」、track は「順序/グループ制約役」、comp/sequence は「container 役」、device は「信号処理役」、variable は「値定義役」。役割は排他でなく組み合わせ可能(例: nest された comp instance は clip 役と layer 役を同時に持つ)。**役割語彙の上限は未確定** — 「6 役割程度」という初期の目安は U05 で撤回し、UP-01〜07 を表すのに必要な最小語彙を fixture で検証してから決める。
- time: 時間の正本(単一 master clock か、context ごとの clock か)は**未確定**。container ごとの local time と media source time の写像、独立した音声 sample/tempo の扱い、拍/小節の tempo map 注釈層は共通の検討対象。「frame master」を先に固定しない。automation/envelope の評価時間も同じ写像規則に従う必要がある。
- reference: matte・parent・変数 binding・send/return・同期を**型付き edge**として一級市民化する方向は有力だが、edge の最小集合と scope(definition/instance)・有効性規則の詳細は未確定。暗黙参照(「隣のレイヤー」)を禁止する原則は維持。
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

| Fixture | 案A(非断絶: 共有 identity の二世界) | 案B | 案C |
| --- | --- | --- | --- |
| F1 nest 時間 | 双方向写像規則が必要。規則を誤ると実証済み失敗を再現 | containment + local time 写像で定義可能(写像規則自体は未検証) | 書けるが「誰が時間を持つか」が暗黙 |
| F2 matte 越境 | 世界ごとの参照規則+共有 ID で扱えるが、scope/有効性を両世界で整合させる必要 | 型付き edge + scope/有効性で統一的に扱える | edge は書けるが対象の空間性が不明瞭 |
| F3 変数伝播 | 変数を両世界へ結ぶ binding 規則が必要。instance override の scope を世界間で一致させる | binding edge の scope(definition/instance)で一貫(規則詳細は未確定) | 書けるが override の意味が view 依存になる |
| F4 containment | parent/group/folder/nest が別操作系。共有 ID があっても操作系の区別は残る | containment/parent/bind を別 edge 型に分離すれば区別可能 | 全て「並び」の違いに見え区別が消える |
| F5 時間系 | 世界ごとの timebase 変換規則が増える。独立音声 sample/tempo の置き場が問題 | master/local/source の写像で統一できる可能性(正本未確定) | node が時間を持つかの判定が暗黙 |
| F6 audio routing | 編集世界に routing 概念がなく、橋渡し edge/規則が必要 | route edge として映像の参照と同型に扱える | 書けるが信号の向きが view 依存 |
| F7 4K 同時状態 | view が別 model を読むため状態同期が複雑。共有 project state の範囲を定義する必要 | shared project state + view-local state の分離が明確 | 同じが、対象の性質が弱い |

## 比較の現状と最小契約の候補(U05 更新)

当初「案B を基盤」とした推奨は、静止画では意味保存を証明できないため**暫定へ差し戻した**。現在の比較状態:

- **案B(単一 graph + capability 役割 + view 投影)**: fixture への適合性は高いが、「全てが node」の抽象化リスクと、役割語彙・edge 型・時間正本の最小契約が未検証。nest=containment・sync edge・frame master の記述は検証前の仮置きであり確定ではない。
- **案A 非断絶版(共有 identity を持つ二世界)**: clip/track と layer/comp が安定 ID・参照・時間写像を共有する構成。編集/合成で見え方が違う利点は残るが、双方向写像規則・nest 境界の保存規則・変数/matte/routing の両世界整合が全て証明責任になる。断絶版よりはるかに強いが、写像規則の複雑さは残る。
- **案C(均質 node)**: 意味を view 側へ逃がす案Bの劣化版として不採用方向は維持。ただし「役割=capability の束」という語彙節約の発想は案B/案A双方の node 表現に使える。

**確定に必要な契約検証(F1〜F7 の具体例)**:

1. nest の definition/複数 instance で、ID・選択・時刻・parameter が境界を越えて保存されるか(負例: 4 frame trim でテキストがずれる)。
2. trim/remap・time stretch で source↔local↔sequence の写像が一意か。
3. 独立した音声 sample/tempo と映像 frame の関係をどう置くか(単一 master clock を仮定しない)。
4. 同期(sync)と評価依存(evaluation dependency)を別の意味として区別できるか。
5. track の順序/重なり/transition 制約を意味モデルで表せるか。
6. B03b の既存同期契約を回帰させない。

これらを満たす**最小の契約**を ADR に記録してから採否を決める。対象/文脈/配置の分離(workspace 側の決定)はこの比較と独立に維持する。

> **U05 レビュー対応**: ADR-0010 の案B採用記述は暫定へ修正した。その後 #459 で F1〜F7 の実行契約比較を行い、案B を採用と再決定した — 結果と最小契約は [meaning-contract.md](meaning-contract.md)、決定記録は ADR-0010 決定1。

## 残る未決(D03/D04 へ)

- 役割語彙の最小集合(UP-01〜07 を表すのに必要な capability の下限。上限は設けない)。
- clip/track の「順序・重なり・gap・transition」を意味モデルでどう表すか(順序制約・edge・別存在の比較)。
- 時間の正本: 単一 master clock か context 別 clock か。独立音声 sample/tempo・subframe の扱い。
- 変数の time-varying 値(FC-13: keyframe/automation との関係)を binding edge の評価規則としてどう定義するか。
- 同期(sync)と評価依存の区別、B03b 同期契約との整合。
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

FC-01〜13 の UP 対応・証跡 status の完全な台帳は [fc-ledger.md](records/fc-ledger.md) を正本とする。

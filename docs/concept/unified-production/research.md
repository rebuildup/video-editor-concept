# 参照調査(D01)

[Unified production spec](spec.md) の Reference を、機能一覧ではなく「制作方法がどこで統合され、どこで断絶するか」の観察として記録する。目的は既存製品の模倣ではなく、断絶を生む構造的原因を特定し、統合案の判定基準を作ること。各項目の一次情報は spec.md の Reference link を正本とし、本書は観察と解釈を記す。

## Affinity — 文書統合と作業面の切替

- Vector / Pixel / Layout の tool が一つの document と layer stack を共有し、persona(studio)単位で tool palette と panel を切り替える。写真補正→vector 化→組版が file 変換なしで完結する。
- **統合の構造**: document/layer が唯一の正本で、tool は document への異なる編集面。作品データと作業方法が分離されている。
- **断絶の残り**: 時間軸を持たない。motion・音・変数の時間評価は対象外であり、「制作方法の統合」は空間・媒体の統合に留まる。
- **示唆**: 我々が継承すべきは「同一データへの複数の作業面」であり、Affinity のような persona 切替は UP-08 の workspace topology の参照になる。ただし Affinity は逐次的な工程(写真→vector→layout)の統合であり、同一時刻の並行的多面性(Session/Arrangement 型)は別問題。

## After Effects — 精密合成と nest の意味

- Composition/layer/property/keyframe の model、track matte(source/target/inverted の明示参照)、precomp/nest による再帰的な時間・空間の隔離。
- **統合の構造**: comp が「時間を持つ group」であり、layer が comp 内の時間的存在。matte・parent・expressions はすべて明示参照または評価規則として model に存在する。
- **断絶の境界**: footage(clip)と layer の間に変換がある。time stretch/remap・collapse transformations・proxy 経由の編集は意味を失わせる既知の断絶点。audio は二次的で、signal flow/routing の概念が薄い。
- **示唆**: UP-02/03/04 の参照元として最も精密な model。ただし AE は「合成の精度」を価値の中心に置き、編集(clip 並べ)を内側に持たない。我々の統合は AE model を編集側へ持ち込む方向で検証する。

## Premiere Pro — 編集と nest、他 app との橋

- Timeline の track/clip(model は V/A 別 track、clip は source↔sequence 時間を持つ)、nest(sequence in sequence)による再帰、Dynamic Link / Replace で AE comp と相互運用。
- **統合の構造**: 「まず編集」という線形 model が中心。nest は編集単位を comp 的に隔離する最小の仕組み。
- **断絶の境界**: AE との往復は file/comp 単位の橋であり、同一 project 内の連続した意味ではない。clip を AE で開くと footage↔layer 変換が発生し、trim/transition/音声の一部は引き継がれない。audio は clip/track gain と基本 effect に留まり、routing/return の概念がない。
- **示唆**: UP-06 の参照。「編集側が clip/track を、合成側が comp/layer を使い分ける」二元性を、我々は一つの意味モデルで両立させる必要がある。Premiere→AE の変換で失われるもの(UP-01 の検出条件)が、そのまま我々の負例 fixture になる。

## Ableton Live — 同一データの二つの作業法と routing

- Session View(非線形な clip 起動・試行)と Arrangement View(線形な曲構成)が同じ clip/track/device を共有。Racks は device の group + macro、Return track は send/return の bus、automation lane は clip/track/envelope の対象を明示。
- **統合の構造**: 「同じ音楽データを、即興的な試行面と構成的な編集面の二つの方法で扱う」。view の切替はデータ変換を伴わない。
- **断絶の境界**: 映像・テキスト・変数の概念がない。automation は audio parameter 中心で、映像の keyframe/curve とは別系統。Session↔Arrangement の行き来は人間の意識的な view 選択であり、両者の中間的な「部分だけ別方法で見る」が弱い。
- **示唆**: UP-07/08 の最重要参照。「同じ対象を別の制作方法で扱う」価値の実証例。Racks の「device を group して macro で統括」は、我々の effect chain/group(precomp 内の処理束)の analog になる。Return/send は UP-07 の routing を必須要件にする根拠。

## Figma variables — 型付き値・collection・mode・alias

- Color/Number/String/Boolean/Timing/Easing の型付き変数、collection + mode(例: light/dark)、alias(変数→変数参照)と scope(どの property/instance に効くか)を明示。mode 切替で binding 先へ一括伝播。
- **統合の構造**: 「値」を第一級の対象にし、property は値への参照を持つ。変更は binding 経路を通って伝播し、直接編集との区別が model にある。
- **断絶の境界**: 時間評価を持たない。Timing/Easing 変数は animation の長さ・曲線であって、時間軸上の値変化(keyframe/automation)ではない。mode は離散的な全体切替であり、「この instance だけ別 mode」の override 表現は限定的。
- **示唆**: UP-05 の参照元。型・collection・mode・alias・scope の語彙をそのまま検討対象にできるが、「値が時間とともに変わる」映像では変数と keyframe/automation の関係を別途設計する必要がある(FC-13 の依存関係と直結)。

## 横断的な発見(D02 への入力)

1. **断絶は「変換点」に集中する**。Premiere↔AE、clip↔layer、session↔arrangement の往復で意味が落ちるのは、異なる制作方法が別データ構造・別 file・別 app を要求するため。我々の統合価値は「同じ project/同じ ID/同じ時刻のまま方法を切り替えられる」ことにある。
2. **「方法の違い」は view の問題ではなく model の問題**。Ableton が証明するように、良い統合は同じ対象に複数の操作意味論を持たせる。逆に Affinity のように document が単一でも、時間・信号・変数がなければ統合は不完全。
3. **暗黙の参照は壊れる**。matte の「隣のレイヤー」暗黙参照、nest の不可逆変換、folder/parent の混同は、いずれも参照・包含・継承を明示 model にしないことに起因する。UP-02/03/05 は「参照を第一級にする」一つの原則で貫ける可能性がある。
4. **時間の単位系が製品ごとに違う**。frame / bar-beat-sixteenth / millisecond / source↔sequence。我々は UP-07 の拍/小節と UP-06 の frame を同じ project で扱う必要があり、時間の正本と変換規則を D02 で決める。
5. **routing は「見えない信号経路」として設計する**。Ableton の send/return/mixer が映像の matte/parent/variable propagation と同型の「対象→経路→結果」の構造を持つ。UP-07 と UP-02/05 を別機能として設計すると、この共通構造を逃す。

## D02 への未決問

- clip/track/layer/comp/asset を一つの意味モデルでどう区別するか(全て同一 row にしない、が spec の要求)。
- nest/precomp/group/parent/folder の包含・継承・参照をどう分けるか(F4 fixture)。
- 変数(値)と keyframe/automation(時間変化)と matte/parent(参照)の関係をどう一つの依存 model に載せるか(F2/F3/F5)。
- Session 的な非線形試行と Arrangement 的な線形編集を、映像 project でどう共存させるか(O10)。
- 複数 workspace/window で shared time/selection と local view state をどう分けるか(F7)。

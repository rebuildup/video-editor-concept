# 制作環境是正 — #466〜#472 の契約整理と受入条件(#473)

[environment-evaluation.md](../environment-evaluation.md) の独立評価([evaluation-report.md](../../../verification/2026-12-12-unified-production-eval/evaluation-report.md))で major と判定された #466〜#472 を、意味・操作契約 / 状態・投影契約 / 制作環境・空間設計の 3 層へ整理し、依存関係と受入条件を固定する。対象 mockup は `mockups/unified-production.html`、対象 commit は release-0-4-0 の `5ec3bee`(PR #463 + #465 統合後)。

## 評価で支持された背骨(維持するもの)

是正はこの背骨を壊さない範囲で行う。独立評価が positive に確認した事実:

- 共有 master clock・共有 selection・var mode・trim・curveMode が scene 遷移と `history.back()` を生き残り、plain `?scene=` reload のみが状態を初期化する(UP-R1 の成立条件)
- 時刻表記・frame 番号・comp-local offset(trim 反映)の整合
- nest instance の override scope("this instance only")の明示
- vars mode 切替の action→result が 3 output で一致

これらは「意味モデルの背骨として支持された部分」であり、是正対象ではない。変更は投影・操作面・空間配分の契約追加に限定する。

## 契約層への分類

### A. 意味・操作契約 — 「何を操作し、結果がどこへ出るか」の規則

| Issue | 契約上の問題 | 是正する契約 |
| --- | --- | --- |
| #466 | comp viewer / layer stack / curve box が Hero_Title_12s に固定され、選択 clip や instance extent と無関係に表示・時刻が進む | **編集対象の解決規則**: edit scene の comp 列は「現在の編集対象 comp」を投影する。対象は (a) nest clip 選択中はその clip の comp、(b) layer 選択中はその layer の comp、(c) それ以外は共有時刻で active な instance の comp、として一意に解決する。解決した instance の span 外では comp local 時刻を自由走行させず、extent 前後または instance 無しを明示した pinned preview 状態にする。「view は投影でありデータ変換を伴わない」(meaning-model 案B)を操作面へ具体化する規則であり、UI 側の辻褄合わせではない |
| #467 | speed graph が value scale のまま off-plot で空描画。key drag に readout が無く、curve plot と keyframe strip の時間軸・key 集合が不一致 | **UP-04 curve 操作契約**: value graph と speed graph は別の scale・axis・key 表現を持つ(speed は区間微分の step graph で、速度軸はデータから自動決定)。key drag は t/value の readout と inspector 連携を持つ。curve box と keyframe strip は同一の時間軸写像(t/dur → 同一 x 位置)を共有し、strip の key marker は comp の keyframe 集合と一致させる |
| #470(意味側) | device param 編集が signal chain 投影へ伝播しない。fader と automation が同じ gain を別モデルで扱う。send/return が serial insert に見える | **投影の一貫性と信号意味**: device 編集は chain card の表示値へ即時伝播する。fader は channel trim(静的 offset)、automation lane は clip volume envelope(時間変化)という別 parameter であり、mixer は両者の合成規則を明示する。routing graph は clip→insert→master の直列と insert→send→return→master の分岐/合流を port/wire で表し、send/return を直列 insert として描かない |

### B. 状態・投影契約 — 「どの投影が何を見せるか」の規則

| Issue | 契約上の問題 | 是正する契約 |
| --- | --- | --- |
| #466 | (A と同一。投影 retarget と pinned 状態の明示が核心) | 上記 A-#466 を参照 |
| #469 | program out と vars の 3 output が常時 annotation 付きで、clean preview と編集 overlay の区別が UI 上存在しない。`frame frame` の重複表記 | **clean/edit overlay の環境規則**: deliverable 投影(program out・sequence outputs)は既定で clean render とし、編集支援表示(layer box・matte・margin・選択 tag)は編集投影(comp viewer)または明示的な guides toggle でのみ出す。これは表示切替の追加ではなく「どの投影が成果物でどれが編集面か」の環境全体の規則として workspace-editing.md に明文化する |
| #470(投影側) | signal strip の chain card が device 編集後も古い値のまま | A-#470 の投影一貫性として扱う |

### C. 制作環境・空間設計 — 「面積を作業へ使う」配分

| Issue | 契約上の問題 | 是正する契約 |
| --- | --- | --- |
| #468 | 4K で viewer 上下の空白帯・inspector の空白・timeline と重複する overview strip。FHD で clip 名の潰れ・inspector 値の省略・右端 clip の切れ | edit 面の空間配分を「視聴面積」から「操作面積」へ再配分する。重複する sequence overview は役割を限定する(timeline が fit 表示の間は出さない等)。clip 名・inspector の意味上重要な行は FHD でも識別可能な階層を持つ |
| #471 | 4K で signal/device 列の空白と mixer の細帯。FHD で EQ 行 clip・ruler label 衝突・clip strip の窮屈 | mix 面も同じ原則で再配分する。主要操作(値編集・EQ・automation・routing)が 4K/FHD 双方で操作可能な密度を持つ |
| #472 | 変数行に編集 affordance/dirty/reset が無い。共有時刻の output が binding/override の差分を見せない。count/glyph の矛盾。output 配分と vars panel の空白 | vars 面を「値の一覧」から「変更→影響範囲→成果物差分を追う面」へ再設計する。変数行は編集状態(dirty/reset)を持ち、binding/override は共有時刻で可視化できる locate 経路を持ち、count/glyph は実 binding と一致する |

## 依存関係と統合順

実装は `mockups/unified-production.html` 単一ファイルへの変更が中心のため、同一領域を触る Issue は直列とする。依存の根拠:

1. **#466(編集対象の解決規則)** — comp 列の対象モデルを先に確定しないと、#467(curve/strip は対象 comp の投影)と #468(comp column の空間配分)が宙に浮く
2. **#467(curve 操作契約)** — #466 の対象 comp に対して curve/strip を実装
3. **#468(edit 空間配分)** — 機能面が確定した後で面積を配分する(空白帯へ機能を足すのではなく、機能に面積を与える)
4. **#469(clean/edit overlay 環境規則)** — vars outputs にも同じ規則を適用するため #472 より先。edit program も対象
5. **#470(mix 投影・信号意味)** — mix の意味が決まってから #471 で空間配分する
6. **#471(mix 空間配分)** — #470 の routing/device 面が確定した後
7. **#472(vars 編集・成果物比較)** — #469 の clean 規則を outputs へ適用する最終段

統合順: **#466 → #467 → #468 → #469 → #470 → #471 → #472** → 統合候補の独立再評価。

## Issue ごとの受入条件(局所検証)

各 Issue の PR は次を満たす局所証跡を `docs/verification/` 配下へ残す。判定軸は environment-evaluation.md と同じ(視覚階層・空間配分・操作対象と結果の対応・状態連続性・意味モデル整合・実在ツール比較)。

- **#466**: S1-02 相当(別 nest clip 選択)と S1-06 相当(選択 instance の span 外 seek)で、comp viewer/layer stack/inspector/curve box の対象が選択と extent に一致するか、pinned/out-of-extent が明示される。comp local 時刻が extent 外で自由走行しない
- **#467**: speed graph に speed curve と key が描画され range が速度単位として妥当。value/speed 切替で key 表現が対応する。curve key drag 中に t/value readout が出る。curve box と keyframe strip の時間軸が整列し key 集合が一致
- **#468**: 4K/FHD の edit baseline で、空白帯が作業面へ再配分され、重複 overview が除去または役割限定される。FHD で clip 識別と inspector 主要行が読める
- **#469**: program out と vars outputs が既定 clean で、comp viewer は編集投影として overlay を保持。guides toggle で deliverable 面へ overlay を出せる。`frame frame` 等の表記重複が無い
- **#470**: device param 編集が chain card へ伝播。fader/automation の役割(trim vs envelope)が UI 上区別される。routing graph が send/return の分岐を wire で示す。automation drag に t/value readout と dB 軸がある
- **#471**: 4K で signal/device/mixer の空白が作業面へ再配分され、FHD で EQ 行・ruler・clip strip が操作可能な密度を持つ
- **#472**: 変数行が編集可能で dirty/reset が見える。binding/override が locate 操作で共有時刻上に可視化される。count/glyph が実 binding と一致。output 比較が形式差を保ったまま判読可能

## 再評価の要件

全 Issue 統合後、統合候補 commit を対象に environment-evaluation.md の手順で**新規の**独立 cold review を実施する。前回結果の引き継ぎ確認ではなく、同一基準の再評価とする。Major 以上の指摘が残る場合は是正と再評価を継続する。判定と原文は新しい `docs/verification/` directory へ保存し、前回 Major 指摘(#466〜#472 の各 finding)の解消証拠と新規指摘の処理結果を対応付ける。

## 非対象

- SA-05 の最終受入、意味モデル全体の最終確定、main 統合
- 実編集 engine、実メディア codec
- 情報追加・空間充填そのものを改善とみなす変更(上記受入条件に照らして判定する)

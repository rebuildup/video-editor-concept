# T07 FC ledger — FC-01〜FC-13 引継ぎ確認

Issue #401 / acceptance.md。`docs/concept/visual-control-redesign/future-concepts.md`
の全 13 ID について、(a) 追跡可能性、(b) v0.3.0 採用構造が将来設計を
不必要に狭めていないか、(c) 次期設計へ昇格する未決論点、を記録する。

判定日は 2026-12-09、対象 head は branch `401`(=`400` head `2d529dd`
+ T08 証跡 branch `402` の内容を含む stack)。採用契約の正本は
ADR-0008(interaction-model.md / workspace-information.md /
design-system.md §5.8.1)。

## 追跡可能性

全 13 ID が future-concepts.md の要求台帳 table に存在し、状態は
冒頭規定どおり **Deferred / design pending**。close・実装済み・
受入済みへの格上げは行っていない。v0.3.0 の mockup は FC 機能を
実装していない(TL kind は footage/audio/graphic/null/adjust の
既存範囲に留まる)。

## 採用構造との整合レビュー

| ID | v0.3.0 採用構造による制約評価 | 判定 | 拡張経路 / 未決論点 |
| --- | --- | --- | --- |
| FC-01 | topology は canvas を**暫定**採用、dockwin を `?variant=dockwin` に保持削除せず。catalog は全 variant の specimen を保持。FR-09 の比較義務は ADR-0008 に記録済みで、固定 panel 配置を恒久契約にしていない | 制約なし | 新 topology は同じ variant/specimen 機構で比較可能。canvas の暫定性は owner の実画像受入(T08)に依存 |
| FC-02 | layer kind は footage/audio/graphic/null/adjust。text/shape/solid/camera/light は未モデルだが、kind→行・bar・inspector の写像はデータ駆動(tlBuildRows/propValue)で、新 kind 追加を妨げる構造的固定なし | 制約なし(coverage gap は既知) | 種類別 mockup は別 Spec/Issue へ昇格。kind 追加時に TL_ROW_H/TL_BAR_T の対応表を拡張する形が自然 |
| FC-03 | tlBuildRows は group→prop の開閉 nesting を持ち、collapsed preset も存在。group/precomp/parent の**意味区別**は未モデル(同じ group 概念に留まる) | 部分的な土台あり・意味は未決 | precomp 境界・nest の時間座標は FC-08 と連動して設計。現行の open/collapsed は表示状態のみで hierarchy 意味を規定しない |
| FC-04 | viewer は単一 `.viewer` 前提。ただし viewer chrome・選択 overlay・statusbar は surface 単位の component で、複数 viewport を構造的に禁止していない | 制約なし | 未決: viewport 間の共有選択/時刻/zoom の所有権。split view の状態図が次の成果物 |
| FC-05 | timeline 自体が時間 overview として機能。空間 minimap は別対象で、現行に実装・禁止のいずれもなし | 制約なし | FC 本文どおり時間 overview と空間 overview を分離して検討。viewport rect と `.tl` の対応モデルは未設計 |
| FC-06 | FR-10 採用で head = identity + vis/solo/lock、低頻度操作は `?tlops` 開示へ。**配置の一例を採用したが恒久固定ではない** — head 内容は row model 由来で、頻度別配置の再検討を妨げない | 採用判断は記録済み・FC は開いたまま | 頻度/対象範囲/操作コストによる配置比較が次の設計対象。現行採用は「全操作常設を必須としない」FR-10 の実装例 |
| FC-07 | EC panel は section/prop の階層を持つが、effect の適用 scope(対象集合・順序・合成境界)の意味モデルは未実装 | 制約なし | scope の対象表示・変更・競合例は新規設計。現行 inspector は単一 layer の property 編集に限定されることを明示 |
| FC-08 | `?unit=frames/count/feet/timecode` で時間軸表現を既に parameter 化。layer の in/out/stretch は行に存在。trim/remap/nest/offset の座標変換は未モデル | 拡張経路あり・変換意味は未決 | 時間座標系の対応表(layer span/source frame/comp frame/keyframe/stretch)が次の設計成果物。unit parameter は表現層の先例として有効 |
| FC-09 | AI 指示統合の surface は v0.3.0 に存在しない。product-definition の Should/Won't が範囲を規定 | 制約なし | 指示モデル(comp/layer/property/時間範囲参照・提案/差分/適用/取消)は独立 Spec へ。自動生成と指示統合を分ける FC 本文の区別を維持 |
| FC-10 | 2D layer のみ。camera tool 名は TOOL_NAME に存在するが 3D layer/座標/深度は未モデル | 制約なし | kind 追加経路(FC-02)と同じ。2D/3D 共存の座標・描画順は新規設計 |
| FC-11 | viewer は comp の 2D 表示。camera layer と viewer 視点の区別は未モデル | 制約なし | active camera/編集視点/lens/projection の対応は FC-10 と一体で設計 |
| FC-12 | graph は value channel 表示のみ。speed graph 切替・単位・接線編集は未実装。FC 本文の「片方に決め打ちしない」を維持 | 制約なし | value/speed の選択条件・軸/単位・hold/bezier/複数 channel 比較が未決論点として残る |
| FC-13 | `pv-link` icon は vec の X/Y 連動のみを示し、Parent は別の `pv-choice`。expression・複数 property link・依存方向は未モデル。FC が指摘する「同じ link icon で曖昧」は現行でも link=連動比率のみを意味する | 部分的に区別済み・意味モデルは未決 | 同期/参照/依存/親子の意味と方向・解除・循環/破損状態は次期設計。link metadata は prop 単位(`p.link`)で global 制約なし |

## 結論

- FC-01〜FC-13 の全 ID が追跡可能で、未決のまま残っている。close なし。
- v0.3.0 の採用構造による**不必要な制限は検出されなかった**。canvas の
  暫定採用・dockwin 保持・variant/specimen 機構・データ駆動の row/prop
  model・`?unit=` parameter が拡張経路として機能する。
- FC-06/FC-08/FC-12/FC-13 は「採用した一例」と「未決の意味モデル」を
  分けて記録した。次期設計への昇格時は各 FC の「達成証拠」列を
  そのまま受入条件として使える。
- 追加の引継ぎメモを future-concepts.md 末尾へ記録した。

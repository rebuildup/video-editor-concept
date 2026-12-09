# 将来の制作環境 — 未決構想の要求台帳

所有者が v0.2.0 の差戻しで提示した全構想を保持する。v0.3.0 の視覚・control 刷新に全機能の追加を要求しない。既に product-definition に概念がある場合も「設計済み/受入済み」とはみなさず、操作・表示の設計を再評価する。各項目は Deferred / design pending。設計の着手時に独立 Spec・ADR・Issue へ昇格し、未決のまま close しない。

| ID | 要求・設計論点 | 次の設計で検出する不足 | 達成証拠（将来の受入） |
| --- | --- | --- | --- |
| FC-01 | Figma のような平面展開、またはモダンな window 集合 | 固定 panel 配置以外の関係を示せない、視点移動・作業面の位置が不明 | 同一制作データで複数 topology、navigation/配置/視点の状態図と操作例。今回 FR-09 は視覚方向の比較まで。 |
| FC-02 | コンポジションと AE 的な詳細レイヤー | footage bar のみで text/shape/solid/adjustment/camera/light/property 等を十分扱えない | 種類別の作成・編集・時間/選択・プロパティを含む代表 composition mockup。 |
| FC-03 | グループ化・階層・ネスト | グループと precomp、親子、階層表示の意味が混同される | group/precomp/parent の区別、展開/折畳/移動/複数選択と時間の保持、ネスト境界の設計。 |
| FC-04 | Blender 的な複数ビュー | 1 viewer 前提、視点ごとの設定・共有状態の区別なし | split view、独立カメラ/視点、共有選択・時刻、独立 zoom の状態と操作例。 |
| FC-05 | クリスタのようなミニマップ | 大きな画面や空間で現在位置・表示範囲が不明 | overview と viewport rect、移動/zoom、複数 viewport との関係。時間 overview と空間 overview は別に検討。 |
| FC-06 | レイヤー名とトグルの所在 | 左固定を前提にして他の構造を探索しない | 頻度、対象範囲、操作コストによる配置決定。FR-10 の先にグループ/複数選択まで拡張。 |
| FC-07 | エフェクトレイヤーの複数レイヤー作用範囲 | 適用対象、順序、合成境界、除外、ネスト越境が読めない | scope の意味モデル、対象の表示、変更、重複/競合する作用範囲の例。 |
| FC-08 | レイヤーとフレーム表示の関係 | layer span、source frame、comp frame、keyframe、stretch が混同 | 対応する時間座標系と変換、trim/remap/nest/offset の例、読み取り/編集経路。 |
| FC-09 | AI ツールでの制作指示形態の統合 | チャット欄追加のみで対象・範囲・意図・結果が不明 | composition/layer/property/時間範囲を参照する指示モデル、提案/差分/適用/取消、手動操作との共存。自動生成と指示統合は分ける。 |
| FC-10 | 3D 機能と 3D 合成 | 2D と 3D の座標・深度・描画順・空間合成を区別できない | 2D/3D layer 共存、座標/軸/深度、transform、合成と選択の状態図・実画面。 |
| FC-11 | カメラ | camera layer と viewer 視点を混同、レンズ/投影/フレーム関係が不明 | active camera、編集用視点、camera transform・lens・projection と出力の対応、複数ビューでの編集例。 |
| FC-12 | イージング：値グラフか速度グラフか | グラフの意味、切替、単位、接線と補間が不明 | value/speed の選択条件、同一 keyframe state、軸/単位、接線/hold/bezier、複数 channel の比較。片方に決め打ちしない。 |
| FC-13 | 値同期と依存関係 | X/Y 比率同期、複数 property link、expression、parent が同じ link icon で曖昧 | 同期/参照/依存/親子の意味と方向、解除、循環/破損状態、直接編集と時間評価の例。 |

これらは非網羅的な探索の起点であり、追加の可能性を禁止しない。既存 product-definition の Should/Won't（特に AI 自動生成）と矛盾する新設計は、対象範囲・意味・受入を確定する時点で正本を改訂する。v0.3.0 で未決の機能を実装済みとしない。

## v0.3.0 採用構造との整合レビュー(T07, 2026-12-09)

FC-01〜FC-13 の全件を再確認し、採用構造(canvas 暫定採用・dockwin 保持・データ駆動 row/prop model・`?unit=` 時間軸 parameter)が将来設計を不必要に狭めていないことを確認した。FC-06 の head 配置・FC-08 の時間座標・FC-12 の graph 意味・FC-13 の link 意味は「採用した一例」と「未決の意味モデル」を分離して記録した。詳細は `docs/verification/2026-12-09-v030-t07/FC-LEDGER.md`。全項目は Deferred / design pending のまま維持し、次期設計へは独立 Spec・ADR・Issue として昇格する。

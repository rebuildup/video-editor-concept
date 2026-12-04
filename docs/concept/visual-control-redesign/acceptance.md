# 検出・受入契約

[spec.md](spec.md) の FR が要求正本。本書は検証の正本。基準は v0.2.0 の実画像と同一 fixture。旧版を PASS とした事実で新要求を無効にしない。

## Matrix

M = rendered DOM / computed style / 静的検査、V = 原寸画像による独立視覚評価、S = 意味・操作経路の確認、O = 所有者受入。機械的に判定不能な美観を数値だけで代替しない。

| ID | 検出条件（fail finding） | 達成条件・Proof |
| --- | --- | --- |
| FR-01 | M: current の役割未定義色、局所 raw color、同じ意味の色の不統一、状態色の混用。V: 青み・彩度・同種の色面が作品/操作階層と競合、旧テーマに見える。 | token/role 対応表、複数 theme の同条件全景、採用根拠、色/状態の実例。全画面に採用テーマを適用。文字コントラストは通常 4.5:1、非テキスト操作/必要境界 3:1 を目安に実測し適用外を記録。色相は固定しない。V/O。 |
| FR-02 | M: selected row/bar の通常状態で色付き四辺 border/outline/inset shadow/pseudo/重ねた同等の枠、左 accent rail。V: 一覧内で複数の枠が視線を奪う。 | Project/Timeline/bar/catalog/queue 等の selected・unselected・hover・focus 比較。装飾選択枠・選択 rail ゼロ。選択と focus を識別でき、canvas の必要な編集枠と区別。欠陥注入（outline/box-shadow 含む）。 |
| FR-03 | M: 同じ alignment group の値端/軸/label/操作 anchor が単位や link、keyframe、icon、label の有無で動く、重なる、切れる。 | 同じ幅・同じ layout mode で対応座標差 ≤1 CSS px（文字の ink 端ではなく slot/数値基準点）。意図的な異種 layout は別 group と根拠を明示。単位なし/px/%/°/dB、正負・桁数、1D/2D/3D、同期 on/off/なし、keyed/unkeyed/非対応、read-only/editable、label 長短/なし、prefix/suffix 有無を組合せ fixture で検証。値と補助操作が独立し見切れゼロ。欠陥注入：suffix/link の出現で数値を押す。 |
| FR-04 | M: 同義 control のサイズ/slot/state 逸脱、操作不可値に編集 affordance。V: ボタン群の入れ子枠、過剰背景・pill、細切れの小 box、古い chrome、選択と押下の混同。 | control inventory と役割別新 primitive、全 catalog state specimen、実画面同部品の整合。pointer/keyboard/focus/開示経路を静的状態・利用可能な mockup 操作で証明。非実装操作は設計証拠として明記。 |
| FR-05 | M/S: 同一選択素材の詳細が複数常設、既定幅で必要な素材名や情報が途切れる、詳細への経路なし。V: 空白/反復メタデータが一覧性を阻害。 | list/grid 等の候補比較、素材名・種類・階層・プレビューの読み取り、長名・複数 bin・音声/映像/comp、選択/検索/分類/詳細開示の各状態。詳細の二重常設なし。意図的省略は完全情報へアクセス可。可視素材数/占有面積を旧版と比較。 |
| FR-06 | M: Project 行頭に分類色を示す細い縦線（border/pseudo/element/gradient）。V/S: 分類が色だけ、選択と混同。 | 分類 rail ゼロ。複数分類・分類なし・選択・hover を並べ、非色覚情報でも識別可能、分類を編集/検索可能な経路。欠陥注入で rail を拒否。 |
| FR-07 | M/S: Timeline footer/app status に説明的パラメータ列、同じ値の無根拠な常設反復、必要情報が消失。 | 全旧常設項目→新所在地/開示トリガー/必要理由の対応表。既定画面の footer/status 占有幅と常設項目数を削減し、意図的例外を明記。Info/詳細/tooltip を実画像で示す。重要なエラー・進行状態は隠さない。 |
| FR-08 | M/S: 全目盛に同じ長い timecode、時刻表示重複、目盛衝突、精密操作不能、時間不一致。 | 同一 zoom で表示文字数・幅の削減を実測。短尺/長尺、zoom in/out、複数 fps、frame/秒/分/時の境界・ゼロ・端点を比較。精密入力は frame 単位で一致、目盛は単調・位置一致・衝突なし。旧版との差と精密入力/hover の状態画像。 |
| FR-09 | V/S: 既存固定 panel を角丸・配色だけ変えた案、作品面より chrome が支配、画面構造と作業の関係が不明。 | 平面/canvas型と dock/window型を同一 fixture/viewport の実寸案で比較（少なくとも2案）。作品面・timeline 面積、動線、視線、panel の関係、将来複数ビューへの拡張性を比較し ADR で選択。採用案は全ワークスペースの共通 shell として実装。O。 |
| FR-10 | M/S/V: タイトル/操作列の位置が旧契約のみで決まる、低頻度操作で時間幅浪費、状態が読めない、layer/track/key の対応崩れ。 | 2 以上の配置候補（既定維持を含めてもよいが理由必須）。選択/複数選択/hidden/solo/lock/展開、狭幅、長名。常設・hover/focus・menu の操作表と実画像。頻用操作への到達経路維持、head/track の行対応と時刻一致。 |
| FR-11 | M/V: 一部画面・catalog のみ改善、既存例外で所有者指摘を握り潰す、未知欠陥を分類外とする、旧版で検出器が反応しない。 | 全 current route/state の coverage 表、独立画像 review（自由観察→要求付き照合）、再現可能な finding と解決証跡。既存 geometry-check を活用し必要な差分だけ追加。全機械検出項目に負例、画像判断は旧版の具体 crop と新画像で対照。 |
| FR-12 | S: 構想 ID が欠落、今回の release close に巻き込まれる、未実装を既成事実化。 | future-concepts 全 ID に追跡・状態・未決設計論点がある。次期設計へ引継ぎ可能。今回の採用構造が不必要にそれらを禁止しない。 |

## Shared fixtures and proof

- 基準画像: tag v0.2.0 の hero-composite と全公開画面を同一手順で撮影。最終候補は同じデータ・viewport・DPR・font・zoom・状態で比較。
- 対象: app 4 workspace / index / system catalog、関連の expanded/collapsed/selection/hover/focus/detail 表現。1600×900 を基本、1280×720 と広幅で layout の成立を確認。コンセプトの対象外であるモバイル編集は必須としない。
- 検出器は rendered DOM の visible 要素と pseudo、computed styles、geometry を対象とする。allowlist は selector の羅列でなく役割/理由/対象に限定し、旧版欠陥を通すために拡大しない。機能境界と装飾境界、canvas artwork と UI chrome は区別する。
- mutation は少なくとも FR-02/03/06/08 と機械検出追加項目ごとに実施。期待した rule ID が失敗することを証明（単なる FAIL 件数では不可）。検出が難しい主観的 finding は実画像で比較。
- evidence ledger: FR ID / surface / state / viewport / observation / expected / detector or review / before/after path / final source SHA / verdict / exception reason。欠陥、要件不一致、提案、未検証を分ける。未知の欠陥も登録可能。
- ticket PR は変更範囲の局所検査、重い全景比較・全 matrix は freeze 後に集約。新しい layout で旧 geometry 契約と矛盾するなら仕様と検査を同時に更新。テスト削除だけは禁止。
- 受入の順序: deterministic PASS → 実画像と具体 finding の解消 → 所有者が全体の視覚方向を受入 → release 承認。レビュー quota 枯渇は別経路に切替、未実施は unverified。AI approve 数は合格条件でない。

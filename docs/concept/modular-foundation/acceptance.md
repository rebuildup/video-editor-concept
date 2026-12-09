# 検出・受入条件

[要求正本](spec.md) の MF を追跡する。静的検査、局所契約試験、DOM/操作試験、実画像レビューを使い分ける。最終全画面検証は freeze 候補に集約し、通常 ticket は変更範囲の最小十分な検証で統合する。

| ID | Fail 条件 | 達成条件 / Proof |
| --- | --- | --- |
| MF-01 | 同じ型・単位・既定値の独立定義、formatted string を parse する値経路、invalid/duplicate ID、型と default/制約不一致 | 機械検証可能な共通 schema/型と実 fixture。各採用型の正例、未知型・欠落単位/成分・範囲外 default・不正 choice の負例。unitless は明示的に許容。 |
| MF-02 | 名前比較で値/curve を選ぶ、同名 property の混同、表示・時刻・曲線の値が不一致 | 同名の別 owner/instance、rename/reorder、各 channel、異時刻、非 animatable 値の契約試験。3 surface の同一 ID と値・time 対応を実測。 |
| MF-03 | vector/editor ごとに parse/format/drag/reset を再実装、桁数や精度の独自定義、error を silent clamp | scalar と組み合わせた editor の共通経路証跡。scrub/直接入力/commit/cancel/reset、符号・小数・step・境界・不正入力、状態変化の局所操作テスト。clamp/reject の方針を定義して検証。 |
| MF-04 | unit/axis/key/aux の有無で対応数値が移動、文字・hit region の clip/overlap、数値や icon の過小化、property 名別 CSS | 同一幅・mode・意味群の numeric-only anchor ≤1 CSS px、全桁/全軸/単位/操作領域の clip/overlap 0。既定幅と狭幅・広幅、負値・小数・4桁超・長い label/unit・1/2/3軸・同期/キー/readonly の組合せ。少なくとも通常300px級、狭幅、広幅を含む。高密度用 control の文字・操作面寸法は実比較で決定し、縮小による合格は禁止。原寸拡大と実測、anchor-only を保った clip 負例、unit-only で数字を動かす負例。 |
| MF-05 | 同期状態で値の意味が変化、keyable/animated/on-key の混同、read-only が書換可能、片側変更で不整合 | 同期 on/off、比率維持、直接入力/drag、reset、key 操作の代表例と不正/非対応の拒否。1操作の結果が関連投影に一致。独立 state matrix。 |
| MF-06 | 新しい effect/layer に generic host/renderer の分岐、他 module の import、手書き row/CSS が必要 | 同一標準型を組み合わせた新規 effect（例：Tint または Directional Blur）と別 layer type を、それぞれ独立 module/登録・fixture だけで追加する challenge。変更ファイルと依存グラフ、生成 UI/操作、既存 module 無変更を証明。既存と重複する例は別の未登録例に置換。 |
| MF-07 | custom editor が host の内部状態/DOM を直接変更、未知 renderer が全 panel を停止 | 標準契約を用いた特殊 editor 一例の登録と編集・取消の証拠、登録欠落/不正定義時の局所 fallback、他 module の継続。必要のない汎用 loader は作らない。 |
| MF-08 | panel 内で topology を条件分岐、shell が特定 panel の markup を所有、複数 instance が view-local 状態を共有 | 同一 panel module から canvas/dock の2配置、Viewer 等の複数 instance（独立 zoom/view、共有 time/selection）の代表 mock、panel 交換/除去で他の panel に修正不要。独自自由配置の採否は FR-09 で判断。 |
| MF-09 | 同じ command の状態・処理を複数箇所で定義、feature ID を host に追加する分岐、相互 import | inventory と依存グラフ、同一 command の menu/toolbar/keyboard 投影の有効条件・操作結果一致、機能追加時の波及差分。 |
| MF-10 | 機能専用の UI 色/寸法 patch、theme が domain/command/layout を変更、旧 slate 微調整のみ | 同じ機能定義・操作 fixture で独立 theme を差し替え、構造と操作不変。配色と構成の実寸比較、部品カタログ、採用テーマの根拠。FR-01/04/09 の視覚判断を別記。 |
| MF-11 | app/catalog の独立 markup、pvVec/pgVec 等の重複、current の variant override、未移行の旧経路を新経路と並存 | current の全 property/control/panel inventory と共通経路対応、catalog fixture は同一 registry から生成、legacy reproduction は隔離。旧経路・関連 CSS・検査・誤った文書参照を撤去。 |
| MF-12 | 測定対象0件、detector の結果と画素/意味の不一致、未移行、失敗が全体へ伝播 | 上記の正負例を独立に検証。追加/削除・交換 challenge は他機能の回帰なし。旧15負例を意味保存（新経路への移植可）、全画面 freeze の原寸比較と FR/SC ledger。 |

設計比較では現在の局所修正方式と共通契約方式を同一 fixture で比較する。依存関係、変更範囲、重複経路、検査の有効性、実際の操作・見た目を根拠とする。ファイル数、行数、抽象化数の最大化/最小化だけで採否を決めない。証跡には対象 SHA、fixture、実際の変更ファイル、再現方法、未検証を記録する。

# Modular foundation 受入条件一覧

[要求正本](../../concept/modular-foundation/spec.md) の Requirements と [受入条件](../../concept/modular-foundation/acceptance.md) の表を ID ごとに原文のまま対応付けた。証跡の有無や達成状況はこの文書では判定しない。
## MF-01

**要求原文**

型付き parameter 定義を唯一の意味正本とする。安定 ID、型、既定値、表示名、単位/変換、範囲・step・precision（適用時）、軸/成分、編集・アニメーション能力を明示。number/integer、percent、angle、distance、2D/3D vector、color、boolean、choice、text、reference、readout と group を必要な範囲で表現。表示文字列を解析して domain 値を作らない。未知型・不正定義を黙って readout にしない。

**Fail 条件**

同じ型・単位・既定値の独立定義、formatted string を parse する値経路、invalid/duplicate ID、型と default/制約不一致

**達成条件 / Proof**

機械検証可能な共通 schema/型と実 fixture。各採用型の正例、未知型・欠落単位/成分・範囲外 default・不正 choice の負例。unitless は明示的に許容。
## MF-02

**要求原文**

Parameter instance と definition を分離。owner/instance/property/channel の安定 ID により値、curve、現在時刻、編集対象を特定。表示名、行番号、画面固有の query string を識別の根拠にしない。Inspector/Timeline/Graph の同一 channel の値は同じ評価・変換経路から得る。型の異なる値や非アニメーション型を無理に scalar/curve として扱わない。

**Fail 条件**

名前比較で値/curve を選ぶ、同名 property の混同、表示・時刻・曲線の値が不一致

**達成条件 / Proof**

同名の別 owner/instance、rename/reorder、各 channel、異時刻、非 animatable 値の契約試験。3 surface の同一 ID と値・time 対応を実測。
## MF-03

**要求原文**

Scalar numeric control を一つの標準プリミティブとし、vector・range・slider・color channel は合成によって成立させる。型固有の choice/toggle/text/color/reference editor は独立 component とする。数値の scrub、直接入力、commit/cancel、既定値 reset、精度・範囲、read-only/disabled/invalid/animated/on-key の違いを標準化する。実モックで代表操作を実証。

**Fail 条件**

vector/editor ごとに parse/format/drag/reset を再実装、桁数や精度の独自定義、error を silent clamp

**達成条件 / Proof**

scalar と組み合わせた editor の共通経路証跡。scrub/直接入力/commit/cancel/reset、符号・小数・step・境界・不正入力、状態変化の局所操作テスト。clamp/reject の方針を定義して検証。
## MF-04

**要求原文**

Row / field group の layout は host 契約に従い、label・key action・value・axis・unit・aux・status を分離。同期や単位の有無で数値 anchor が変わらず、全桁と操作領域が読める。任意要素に対する固定予約、seam、group 外の操作、段組変更などを比較し、値を削る/極端な文字・アイコン縮小で解決しない。狭幅では共通の意味的 layout mode に切り替える。

**Fail 条件**

unit/axis/key/aux の有無で対応数値が移動、文字・hit region の clip/overlap、数値や icon の過小化、property 名別 CSS

**達成条件 / Proof**

同一幅・mode・意味群の numeric-only anchor ≤1 CSS px、全桁/全軸/単位/操作領域の clip/overlap 0。既定幅と狭幅・広幅、負値・小数・4桁超・長い label/unit・1/2/3軸・同期/キー/readonly の組合せ。少なくとも通常300px級、狭幅、広幅を含む。高密度用 control の文字・操作面寸法は実比較で決定し、縮小による合格は禁止。原寸拡大と実測、anchor-only を保った clip 負例、unit-only で数字を動かす負例。
## MF-05

**要求原文**

同期、keyframe、reset、選択、参照は値の種類とは独立した能力/操作契約。比率同期・単純一致・参照依存・親子を区別。未対応を表す状態と無効状態を区別。同期に伴う変更は一つの操作として成立し、他の画面にも整合して反映される。未決の expression/3D 等を実装済みとしない。

**Fail 条件**

同期状態で値の意味が変化、keyable/animated/on-key の混同、read-only が書換可能、片側変更で不整合

**達成条件 / Proof**

同期 on/off、比率維持、直接入力/drag、reset、key 操作の代表例と不正/非対応の拒否。1操作の結果が関連投影に一致。独立 state matrix。
## MF-06

**要求原文**

機能は安定 ID、能力、定義、必要な操作・表示 extension を公開する独立 module とする。built-in も同じ登録経路を通る。既存型だけで作れる effect/layer の追加は定義と登録・fixture のみで成立し、host・generic renderer・他 module のソースを変更しない。新しい editor type は狭い extension point で追加し、既存 renderer への機能別 if/switch を増やさない。

**Fail 条件**

新しい effect/layer に generic host/renderer の分岐、他 module の import、手書き row/CSS が必要

**達成条件 / Proof**

同一標準型を組み合わせた新規 effect（例：Tint または Directional Blur）と別 layer type を、それぞれ独立 module/登録・fixture だけで追加する challenge。変更ファイルと依存グラフ、生成 UI/操作、既存 module 無変更を証明。既存と重複する例は別の未登録例に置換。
## MF-07

**要求原文**

標準 parameter UI を既定とし、特殊 editor（curve、gradient、path 等）のみ明示 extension を許す。特殊 editor は標準の ID/value/command/state/layout/theme 契約を使用し、独自の状態・色・座標規約を増設しない。未知 renderer/未登録機能は明示 fallback と診断を返し、他の機能を破壊しない。

**Fail 条件**

custom editor が host の内部状態/DOM を直接変更、未知 renderer が全 panel を停止

**達成条件 / Proof**

標準契約を用いた特殊 editor 一例の登録と編集・取消の証拠、登録欠落/不正定義時の局所 fallback、他 module の継続。必要のない汎用 loader は作らない。
## MF-08

**要求原文**

Panel content と workspace topology を分離。Viewer、Assets/Project、Inspector、Timeline、Graph、Scopes、Render Queue、Review 等は共通の panel descriptor/host/context を通す。layout は instance ID と配置から構成し、panel が配置や兄弟 panel を直接操作しない。同一 panel を異なる shell・複数 instance で再利用でき、共有状態と view-local 状態を区別。

**Fail 条件**

panel 内で topology を条件分岐、shell が特定 panel の markup を所有、複数 instance が view-local 状態を共有

**達成条件 / Proof**

同一 panel module から canvas/dock の2配置、Viewer 等の複数 instance（独立 zoom/view、共有 time/selection）の代表 mock、panel 交換/除去で他の panel に修正不要。独自自由配置の採否は FR-09 で判断。
## MF-09

**要求原文**

Layer/effect/tool/command/menu/toolbar の構成を棚卸しし、実在する重複・依存を解消する。操作の ID・対象・有効条件・処理は一箇所、menu/toolbar/keyboard/context menu は投影として構成する。機能の登録/発見と配置を分離し、標準化を全機能の巨大な switch/manager へ集約しない。実在しない extension の量産は禁止。

**Fail 条件**

同じ command の状態・処理を複数箇所で定義、feature ID を host に追加する分岐、相互 import

**達成条件 / Proof**

inventory と依存グラフ、同一 command の menu/toolbar/keyboard 投影の有効条件・操作結果一致、機能追加時の波及差分。
## MF-10

**要求原文**

Theme は共通の role/token/primitive contract とし、機能 module から独立。個別 effect・property・panel に対する raw color/寸法/補正 selector を通常経路にしない。意味のある局所可視化（scope、curve、作品等）は明確に分離。FR-01/04/09 の造形刷新を継続し、機能基盤の変更を視覚受入の代替にしない。

**Fail 条件**

機能専用の UI 色/寸法 patch、theme が domain/command/layout を変更、旧 slate 微調整のみ

**達成条件 / Proof**

同じ機能定義・操作 fixture で独立 theme を差し替え、構造と操作不変。配色と構成の実寸比較、部品カタログ、採用テーマの根拠。FR-01/04/09 の視覚判断を別記。
## MF-11

**要求原文**

catalog は製品と同じ定義・registry・renderer・操作部品を使う。新しい definition/extension から標本を生成できる。app 専用と catalog 専用の同等実装、旧 variant の条件分岐で current の契約が変わる構造を撤去。比較履歴は隔離し、現在の renderer に恒久的な二重経路を残さない。

**Fail 条件**

app/catalog の独立 markup、pvVec/pgVec 等の重複、current の variant override、未移行の旧経路を新経路と並存

**達成条件 / Proof**

current の全 property/control/panel inventory と共通経路対応、catalog fixture は同一 registry から生成、legacy reproduction は隔離。旧経路・関連 CSS・検査・誤った文書参照を撤去。
## MF-12

**要求原文**

基盤のサイズではなく、機能追加・交換・失敗隔離・移行完了により拡張性を証明する。型検証、registry の重複/不正 ID 拒否、依存境界、状態同期、parameter layout の正負 fixture、独立 module の追加差分を検証する。検出器の開発や PASS 件数を Goal にしない。

**Fail 条件**

測定対象0件、detector の結果と画素/意味の不一致、未移行、失敗が全体へ伝播

**達成条件 / Proof**

上記の正負例を独立に検証。追加/削除・交換 challenge は他機能の回帰なし。旧15負例を意味保存（新経路への移植可）、全画面 freeze の原寸比較と FR/SC ledger。

# STRATA — 標準契約と独立機能による構成

Tracking: [#418](https://github.com/rebuildup/video-editor-concept/issues/418) / [#393](https://github.com/rebuildup/video-editor-concept/issues/393)
Decision: [ADR-0009](../../adr/ADR-0009.md)
Verification: [acceptance](acceptance.md) / Delivery: [plan](plan.md)

## Goal

制作機能を追加するたびに個別の UI、座標、値変換、状態管理を作らない。小さな標準契約、共通の操作プリミティブ、独立した機能定義を組み合わせて、Inspector・Timeline・Graph・Viewer・Workspace を構成する。標準化は見た目の一律化ではなく、値や操作や状態の意味・責務・接続方法の統一である。プラグイン思考は独立した機能が同じ契約を通じて追加・交換できる構造を指す。

静的 HTML/CSS/JS のコンセプトを維持し、実際の編集エンジン、第三者コードの実行、配布 SDK、ABI、マーケットプレイスは非対象。将来の互換性のために抽象化を先回りして増やさない。実証できる最小の契約を採用し、既存の機能・状態・精度と [FR-01〜12](../visual-control-redesign/spec.md)、[FC-01〜13](../visual-control-redesign/future-concepts.md) を保持する。

## User stories

- 制作者は同じ型の値を、所在や効果名が変わっても同じ感覚で編集できる。
- 制作者は値・単位・軸・同期・アニメーションの状態を混同せず、狭いパネルでも値を欠かさず操作できる。
- 設計者は標準的な新規エフェクトやレイヤー型を宣言するだけで、標準 UI と編集経路を得られる。
- 設計者はパネル内容を変更せずにワークスペースの構造やテーマを組み替えられる。
- 保守者は独立した機能の変更が別機能の CSS・状態・検査へ波及しないことを検証できる。

## Requirements

| ID | 要求 / 成立条件 |
| --- | --- |
| MF-01 | 型付き parameter 定義を唯一の意味正本とする。安定 ID、型、既定値、表示名、単位/変換、範囲・step・precision（適用時）、軸/成分、編集・アニメーション能力を明示。number/integer、percent、angle、distance、2D/3D vector、color、boolean、choice、text、reference、readout と group を必要な範囲で表現。表示文字列を解析して domain 値を作らない。未知型・不正定義を黙って readout にしない。 |
| MF-02 | Parameter instance と definition を分離。owner/instance/property/channel の安定 ID により値、curve、現在時刻、編集対象を特定。表示名、行番号、画面固有の query string を識別の根拠にしない。Inspector/Timeline/Graph の同一 channel の値は同じ評価・変換経路から得る。型の異なる値や非アニメーション型を無理に scalar/curve として扱わない。 |
| MF-03 | Scalar numeric control を一つの標準プリミティブとし、vector・range・slider・color channel は合成によって成立させる。型固有の choice/toggle/text/color/reference editor は独立 component とする。数値の scrub、直接入力、commit/cancel、既定値 reset、精度・範囲、read-only/disabled/invalid/animated/on-key の違いを標準化する。実モックで代表操作を実証。 |
| MF-04 | Row / field group の layout は host 契約に従い、label・key action・value・axis・unit・aux・status を分離。同期や単位の有無で数値 anchor が変わらず、全桁と操作領域が読める。任意要素に対する固定予約、seam、group 外の操作、段組変更などを比較し、値を削る/極端な文字・アイコン縮小で解決しない。狭幅では共通の意味的 layout mode に切り替える。 |
| MF-05 | 同期、keyframe、reset、選択、参照は値の種類とは独立した能力/操作契約。比率同期・単純一致・参照依存・親子を区別。未対応を表す状態と無効状態を区別。同期に伴う変更は一つの操作として成立し、他の画面にも整合して反映される。未決の expression/3D 等を実装済みとしない。 |
| MF-06 | 機能は安定 ID、能力、定義、必要な操作・表示 extension を公開する独立 module とする。built-in も同じ登録経路を通る。既存型だけで作れる effect/layer の追加は定義と登録・fixture のみで成立し、host・generic renderer・他 module のソースを変更しない。新しい editor type は狭い extension point で追加し、既存 renderer への機能別 if/switch を増やさない。 |
| MF-07 | 標準 parameter UI を既定とし、特殊 editor（curve、gradient、path 等）のみ明示 extension を許す。特殊 editor は標準の ID/value/command/state/layout/theme 契約を使用し、独自の状態・色・座標規約を増設しない。未知 renderer/未登録機能は明示 fallback と診断を返し、他の機能を破壊しない。 |
| MF-08 | Panel content と workspace topology を分離。Viewer、Assets/Project、Inspector、Timeline、Graph、Scopes、Render Queue、Review 等は共通の panel descriptor/host/context を通す。layout は instance ID と配置から構成し、panel が配置や兄弟 panel を直接操作しない。同一 panel を異なる shell・複数 instance で再利用でき、共有状態と view-local 状態を区別。 |
| MF-09 | Layer/effect/tool/command/menu/toolbar の構成を棚卸しし、実在する重複・依存を解消する。操作の ID・対象・有効条件・処理は一箇所、menu/toolbar/keyboard/context menu は投影として構成する。機能の登録/発見と配置を分離し、標準化を全機能の巨大な switch/manager へ集約しない。実在しない extension の量産は禁止。 |
| MF-10 | Theme は共通の role/token/primitive contract とし、機能 module から独立。個別 effect・property・panel に対する raw color/寸法/補正 selector を通常経路にしない。意味のある局所可視化（scope、curve、作品等）は明確に分離。FR-01/04/09 の造形刷新を継続し、機能基盤の変更を視覚受入の代替にしない。 |
| MF-11 | catalog は製品と同じ定義・registry・renderer・操作部品を使う。新しい definition/extension から標本を生成できる。app 専用と catalog 専用の同等実装、旧 variant の条件分岐で current の契約が変わる構造を撤去。比較履歴は隔離し、現在の renderer に恒久的な二重経路を残さない。 |
| MF-12 | 基盤のサイズではなく、機能追加・交換・失敗隔離・移行完了により拡張性を証明する。型検証、registry の重複/不正 ID 拒否、依存境界、状態同期、parameter layout の正負 fixture、独立 module の追加差分を検証する。検出器の開発や PASS 件数を Goal にしない。 |

## Success criteria

MS-01: MF-01〜12 の受入証跡が対応し、既存の FR/SC を縮小しない。
MS-02: 新しい effect と layer 定義を独立して追加し、標準 UI、対象の Timeline/Graph、catalog と操作経路が generic code の変更なしで成立する。必要な非対象機能は適用不可として明示。
MS-03: 数値表示と意味整列を両立した実画像・実測・操作試験。特定 fixture の桁だけを通す補正や判定除外が不要。
MS-04: 同一 panel の複数 topology/instance、独立 theme、command 投影が成立し、一機能の削除/失敗で他機能が壊れない。
MS-05: 利用側の移行と旧重複経路撤去を完了し、全画面の造形刷新と所有者受入を別に証明。release→main は明示承認まで禁止。

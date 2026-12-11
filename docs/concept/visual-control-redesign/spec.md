# STRATA v0.3.0 — Visual & Control Redesign

- Status: Accepted requirements / design selection pending
- Tracking: [#393](https://github.com/rebuildup/video-editor-concept/issues/393)
- Baseline: [v0.2.0](https://github.com/rebuildup/video-editor-concept/releases/tag/v0.2.0), [hero-composite.png](https://github.com/rebuildup/video-editor-concept/blob/v0.2.0/docs/media/readme/hero-composite.png)
- Verification: [acceptance.md](acceptance.md)
- Delivery: [plan.md](plan.md)
- Foundation extension (required before release): [Modular foundation](../modular-foundation/spec.md)
- Deferred concepts: [future-concepts.md](future-concepts.md)

## Problem and authority

所有者は v0.2.0 の公開画像を見て「変わってない」「AI Slopな部分が残っている」と差戻した。以前の独立 reviewer による意図的設計分類や geometry PASS はこの受入に優先しない。特定の CSS 違反を減らすのではなく、配色・面・コントロール・情報配置を統合した新しい視覚言語に更新する。従来の設計契約自体が欠陥の原因なら改訂する。採用前の案を current として継ぎ足さない。

今回の最優先は色調整とコントロール構造のモダン化。静的コンセプトとして全画面に波及させる。映像編集エンジンの実装、全将来機能の追加は非対象。機能の意味・精度・アクセシビリティ・既存アクセス経路を失わない。情報設計や配置の変更は許可し、旧位置・旧外観・旧常設列の維持を制約にしない。

## User stories

- US1 (P1): 制作者として、作品を中心に静かで現代的な作業面を使いたい。色や枠が制作対象・選択・状態と競合しない。
- US2 (P1): 制作者として、値・単位・同期・キーフレームを迷わず正確に編集したい。任意部品が増減しても同種の数値を視線で追える。
- US3 (P1): 制作者として、素材、現在時刻、レイヤー、詳細情報を必要な時に見たい。常時表示による幅の浪費・情報重複をなくす。
- US4 (P1): 制作者として、従来の固定パネル集合に縛られない一貫した作業環境を見たい。平面型・ウィンドウ型の成立を実物で比較できる。
- US5 (P2): 設計者として、将来の制作構想を欠落なく保持し、次の設計で検討できる。現行の見た目に機能を足すだけで終わらない。

## Functional / visual requirements

| ID | 所有者指摘・要求 | 必須達成状態 |
| --- | --- | --- |
| FR-01 | 全体の色が AI Slop、古臭い | 背景、面、文字、機能色を役割から再構成。色相や彩度の選択根拠を実画面比較で示す。既存青系 token の微調整のみは禁止。作品と UI の色を分ける。 |
| FR-02 | 水色のボーダーで囲む箇所 | 選択された Project 行、Timeline 行、bar 等に装飾的な色付き四辺枠を使わない。面・明度・文字・対象の関係で選択を読めるようにする。実際の focus-visible、編集対象の canvas bounding box、操作ハンドルは別の機能として保持。 |
| FR-03 | 単位・リンク風アイコンで値がずれる | 値の桁基準、軸、単位、同期、keyframe、補助操作を独立した意味スロットで管理する。同じ整列群では任意要素の有無で基準点・行高を変えない。意味が異なるコントロールを無理に同幅化しない。 |
| FR-04 | 全体のコントロール構造が古い | ボタン、トグル、select、数値入力、slider、vector、tab、toolbar、menu を操作の意味から再設計。静止時の affordance、hover、pressed、selected、disabled、focus、keyed、read-only、error を区別。枠・pill・小面の反復や二重 chrome を既定にしない。 |
| FR-05 | PROJECT の情報配置が無駄 | 素材名・サムネイル・階層・選択を主構造にする。同じ情報の二重常設、切れたメタデータ行を既定にしない。詳細は選択・Info・開示に移し、検索・分類・識別・素材比較への経路を残す。list/grid の選択は実物比較で決める。 |
| FR-06 | PROJECT 左の分類色ラインが UX 悪い | 左端の縦色ラインを分類の既定手段から廃止。代替分類（例: 意味のある色面・小記号・ラベル/フィルタ）を比較し、色なしでも分類・選択・種別を区別できる。 |
| FR-07 | 左下の説明的パラメータ表示が AI Slop | Timeline footer と app status の常設項目を棚卸し。選択レイヤー timing、render time、work area、fps、解像度、preview/cache 等を用途別に再配置。必要な情報は Info、hover/focus、選択時詳細、文脈操作で取得可能。重複・説明文字列の帯を既定にしない。 |
| FR-08 | 時間表示が無駄に幅を取る | 目盛、現在時間入力、範囲、素材尺、フレーム精度を別役割にする。目盛は zoom/単位に適応した短縮表記、精密入力は必要な場所に集約。フル timecode の反復と個別囲いを廃止。時刻・frame・fps の正確さは保持。 |
| FR-09 | Figma的平面展開がなく、ウィンドウ集合としてもテーマが弱い | 共通の制作データで平面/canvas型、dock/window型の実寸案を比較。配置、面の関係、余白、密度、操作の到達性を設計し、選択理由を ADR に記録。単純な角丸付与や Figma の外観模倣では不可。 |
| FR-10 | Timeline のタイトル・トグルが一番左である必要性 | 頻度・対象・階層・時間との対応により layer identity/操作列の配置を比較。全操作常設を必須としない。表示・solo・lock 等は素早く操作可能、低頻度操作は開示可能。タイトルと時間範囲の対応、キーとの対応は保持。 |
| FR-11 | 全体を見直し、自律的に欠陥を発見できる必要 | Composite/Animate/Finish/Review、入口、catalog、表示状態を横断。既存 ui-slop-review と geometry を新契約に適合させ、未知の欠陥も発見・分類する。機械検出できる項目と独立視覚/意味レビューを分ける。 |
| FR-12 | 機能構想が無限に残る | [future-concepts.md](future-concepts.md) の全 ID を別設計の未決要求として維持。今回の配色・control 刷新のために必要な配置上の可逆性を確保し、未設計機能を実装済みとしない。 |

## Key entities and state

Theme role (surface/ink/semantic/selection/focus/time/category), Control family, Semantic slot, Information placement (persistent/contextual/on-demand), Workspace topology, Layer identity, Time representation, Finding, Acceptance evidence. Workspace topology と Theme は独立した判断軸であり、片方の採用をもう片方の採用とみなさない。選択、hover、focus、pressed、keyed、分類、時刻は独立。現行の time / selection / work area / graph mode の共有意味を保つ。操作を隠す場合は keyboard/focus/明示開示を用意し hover 専用にしない。

## Success criteria

SC-01: [acceptance.md](acceptance.md) の FR-01〜12 を全件追跡し、未解消の客観欠陥・所有者要求の不適合ゼロ。未実施を PASS にしない。
SC-02: 新しい theme と control family が全 current surface に共通適用され、旧 v0.2.0 との差が同条件画像で確認できる。色だけ変えた案・既存レイアウトへの局所 patch で完了しない。
SC-03: 任意要素・縮幅・長文・状態変化で意図しない整列崩れ/重なり/見切れゼロ。旧版または欠陥注入で検出器の拒否を証明。
SC-04: 情報削減後も必要な精密時刻・素材詳細・レイヤー操作への経路が存在。情報密度を下げるために機能を削除しない。
SC-05: 全画面の実画像で所有者受入を得る。独立 reviewer の多数決や score は代替しない。release→main は別途明示承認。

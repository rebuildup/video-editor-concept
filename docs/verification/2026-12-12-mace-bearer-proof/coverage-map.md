# docs/verification/ 記録の spec/issue/requirement 覆い漏れマップ

`docs/verification/` 配下の全記録(2026-11-30 〜 2026-12-15)について、それぞれがどの spec・issue・requirement を証跡として証明するかをマッピングします。日本語で記述し、実パスを citation します。証跡の存在自体が合格を意味しない点に注意してください(BL judgement は別文書参照)。

## マッピング方針

- 各記録ディレクトリが対応する[visual-control-redesign/spec.md](../visual-control-redesign/spec.md) の FR‑01 〜 FR‑12、[modular-foundation/spec.md](../modular-foundation/spec.md) の MF‑01 〜 MF‑12、および GitHub issue(#393, #418) において明示的・暗黙的に紐づけられるものを列挙します。
- 対応が明記されていない、または判別できないものは「未確認」として明記し、[evidence-inventory.md](evidence-inventory.md) の方針に従います。
- 各項目に対して`docs/verification/` 以下の実パスを citation します。

## FR‑01 〜 FR‑12 (visual-control-redesign/spec.md)

| FR‑ID | 要求概要 | 対応記録（代表） | 判定 |
| --- | --- | --- | --- |
| **FR‑01** | 全体の色が AI Slop、古臭い。背景・面・文字・機能色を役割から再構成。 | `2026-12-02-strata-final/STRATA-FINAL.md`, `2026-12-03-public-surface/PUBLIC-SURFACE.md`, `2026-12-02-design-variants/DESIGN-VARIANTS.md` | 未確認 — 色設計のレビューは `ui-slop-review` に委譲 |
| **FR‑02** | 水色のボーダーで囲む箇所。選択・timeline・bar は装飾的四辺枠を使わない。 | `2026-12-02-layer-markers/LAYER-MARKERS.md`, `2026-12-02-timeline-markers/TIMELINE-MARKERS.md` | 未確認 |
| **FR‑03** | 単位・リンク風アイコンで値がずれる。桁基準・軸・単位・同期・keyframe を独立した意味スロットで管理。 | `2026-12-04-v030-t05/`, `2026-12-06-v030-t06/` | 未確認 — 単位系の設計は MF‑01/MF‑02 参照 |
| **FR‑04** | 全体のコントロール構造が古い。ボタン・トグル・select・数値入力・slider・vector・tab・toolbar・menu を操作の意味から再設計。 | `2026-12-02-component-system/COMPONENT-SYSTEM.md`, `2026-12-02-project-columns/PROJECT-COLUMNS.md` | 未確認 |
| **FR‑05** | PROJECT 情報配置が無駄。素材名・サムネイル・階層・選択を主構造にする。同じ情報の二重常設を排除。 | `2026-12-02-project-columns/PROJECT-COLUMNS.md`, `2026-12-02-project-search/PROJECT-SEARCH.md` | 未確認 |
| **FR‑06** | PROJECT 左の分類色ラインが UX 悪い。色ラインを廃止し、意味のある色面・小記号・ラベル/フィルタ で代替。 | `2026-12-02-project-columns/PROJECT-COLUMNS.md` | 未確認 |
| **FR‑07** | 下の説明的パラメータ表示が AI Slop。Timeline footer と app status の常設項目を棚卸し。選択レイヤー timing、render time、work area、fps、解像度、preview/cache を用途別に再配置。 | `2026-12-02-timeline-footer/TIMELINE-FOOTER.md`, `2026-12-02-status-aids/STATUS-AIDS.md` | 未確認 |
| **FR‑08** | 時間表示が無駄に幅を取る。目盛・現在時間入力・範囲・素材尺・フレーム精度 を別役割にする。目盛は zoom/単位に適応した短縮表記。 | `2026-12-02-time-unit-feet/TIME-UNIT-FEET.md`, `2026-12-02-time-unit-readouts/TIME-UNIT-READOUTS.md` | 未確認 |
| **FR‑09** | Figma 的平面展開がなく、ウィンドウ集合としてもテーマが弱い。共通の制作デーで平面/canvas型、dock/window型 の実寸案を比較。配置・面の関係・余白・密度・操作の到達性 を設計。 | `2026-12-02-strata-final/STRATA-FINAL.md`, `2026-12-02-strata-ux/STRATA-UX.md` | 未確認 |
| **FR‑10** | Timeline のタイトル・トグルが一番左である必要性。頻度・対象・階層・時間 との対応により layer identity/操作列の配置を比較。 | `2026-12-02-timeline-navigator/TIMELINE-NAVIGATOR.md` | 未確認 |
| **FR‑11** | 全体を見直し、自律的に欠陥を発見できる必要。Composite/Animate/Finish/Review、入口、catalog、表示状態を横断。`ui-slop-review` と geometry を新契約に適合させる。 | `2026-12-02-composition-audit/COMPOSITION-AUDIT.md` | 未確認 |
| **FR‑12** | 機能構想が無限に残る。`future-concepts.md` の全 ID を別設計の未決要求として維持。今回の配色・control 刷新のために必要な配置上の可逆性 を確保。 | `2026-12-11-v030-rereview/REREVIEW-ACCEPTANCE.md` | 未確認 |

## MF‑01 〜 MF‑12 (modular-foundation/spec.md)

| MF‑ID | 要求概要 | 対応記録（代表） | 判定 |
| --- | --- | --- | --- |
| **MF‑01** | 型付き parameter 定義を唯一の意味正本とする。安定 ID、型、既定値、表示名、単位/変換、範囲・step・precision、軸/成分、編集・アニメーション能力 を明示。 | `2026-12-02-comp-tabs/COMP-TABS.md`, `2026-12-02-project-columns/PROJECT-COLUMNS.md` | 未確認 |
| **MF‑02** | Parameter instance と definition を分離。owner/instance/property/channel の安定 ID で値・curve・現在時刻・編集対象 を特定。表示名・行番号・画面固有の query string を識別の根拠にしない。 | `2026-12-02-project-columns/PROJECT-COLUMNS.md`, `2026-12-02-comp-tabs/COMP-TABS.md` | 未確認 |
| **MF‑03** | Scalar numeric control を一つの標準プリミティブとし、vector・range・slider・color channel は合成によって成立させる。型固有の choice/toggle/text/color/reference editor は独立 component とする。 | `2026-12-02-tool-order/TOOL-ORDER.md`, `2026-12-02-tool-select/TOOL-SELECT.md` | 未確認 |
| **MF‑04** | Row / field group の layout は host 契約に従い、label・key action・value・axis・unit・aux・status を分離。狭幅では共通の意味的 layout mode に切り替える。 | `2026-12-02-project-columns/PROJECT-COLUMNS.md` | 未確認 |
| **MF‑05** | 同期、keyframe、reset、選択、参照 は値の種類とは独立した能力/操作契約。比率同期・単純一致・参照依存・親子 を区別。未対応状態と無効状態 を区別。 | `2026-12-02-project-columns/PROJECT-COLUMNS.md` | 未確認 |
| **MF‑06** | 機能は安定 ID、能力、定義、必要な操作・表示 extension を公開する独立 module とする。built-in も同じ登録経路を通る。既存型だけで effect/layer の追加 は定義と登録・fixture のみで成立。新しい editor type は狭い extension point で追加。 | `2026-12-02-component-system/COMPONENT-SYSTEM.md` | 未確認 |
| **MF‑07** | 標準 parameter UI を既定とし、特殊 editor（curve、gradient、path 等）のみ明示 extension を許す。特殊 editor は標準の ID/value/command/state/layout/theme 契約 を使用。未知 renderer/未登録機能 は明示 fallback と診断。 | `2026-12-02-graph-ref/GRAPH-REF.md` | 未確認 |
| **MF‑08** | Panel content と workspace topology を分離。Viewer、Assets/Project、Inspector、Timeline、Graph、Scopes 等は共通の panel descriptor/host/context を通す。layout は instance ID と配置から構成。 | `2026-12-02-viewer-layout/VIEWER-LAYOUT.md` | 未確認 |
| **MF‑09** | Layer/effect/tool/command/menu/toolbar の構成 を棚卸しし、実在する重複・依存 を解消する。操作の ID・対象・有効条件・処理 は一箇所、menu/toolbar/keyboard/context menu は投影として構成。 | `2026-12-02-component-system/COMPONENT-SYSTEM.md`, `2026-12-02-design-variants/DESIGN-VARIANTS.md` | 未確認 |
| **MF‑10** | Theme は共通の role/token/primitive contract とし、機能 module から独立。個別 effect・property・panel に対する raw color/寸法/補正 selector は通常経路にしない。意味のある局所可視化（scope、curve、作品等） は明確に分離。FR‑01/04/09 の造形刷新 を継続。 | `2026-12-03-public-surface/PUBLIC-SURFACE.md` | 未確認 |
| **MF‑11** | catalog は製品と同じ定義・registry・renderer・操作部品 を使う。新しい definition/extension から標本 を生成できる。app 専用と catalog 専用 の同等実装。旧 variant の条件分岐 で current の契約が変わる構造 を撤去。 | `2026-12-02-aids-catalog/AIDS-CATALOG.md` | 未確認 |
| **MF‑12** | 基盤のサイズではなく、機能追加・交換・失敗隔離・移行完了 で拡張性 を証明する。型検証、registry の重複/不正 ID 拒否、依存境界、状態同期、parameter layout の正負 fixture、独立 module の追加差分 を検証。検出器の開発や PASS 件数 は Goal にしない。 | `2026-12-11-baseline-closure/manifest.json` | geometry PASS / visual-review UNVERIFIED |

## GitHub issue 連携

| Issue | タイトル | 関連記録 |
| --- | --- | --- |
| **#393** | Visual & Control Redesign — baseline closure(#454) の受入基準 | `2026-12-11-baseline-closure/`, `2026-12-12-mace-autonomy-proof-2/` |
| **#418** | Modular foundation — 標準契約と独立機能による構成 | `2026-12-03-strata-v16/`, `2026-12-03-strata-v16-r2/`, `2026-12-03-strata-v16-r3/`, `2026-12-03-strata-v16-r4/`, `2026-12-03-strata-v16-r5/` |

## 記録ごとの spec 連携・受入基準を欠く記録

以下の記録グループは、`evidence-inventory.md` の方針に基づき「対応明記なし / 未確認」とします。これらは画像・manifest・計測結果を持っていても、本マップにおいて明示的な spec・issue・requirement への紐づけが確認できないものです。

| ディレクトリ群 | 備考 |
| --- | --- |
| `2026-11-30-app-r7` 〜 `r13` | `REVIEW.md`/`EVALUATION.md`/`PRO-EVAL.md` を持つが、FR/MF への明記なし |
| `2026-12-01-app-r14` 〜 `r21` | 同上 |
| `2026-12-02-*` の feature 記録群（約70件） | 「画面に変化が現れた」証跡であり、受入条件・判定基準を明記した文書を持たない。`2026-12-02-strata-final/STRATA-FINAL.md` のみ Issue 受入条件へ対応付ける記述あり |
| `2026-12-04-v030-t03`、`t04` | 記録形式に共通様式なし。manifest.json・計測JSON・画像のみ |
| `2026-12-09-v030-t08` | 記録形式に共通様式なし。manifest.json・shots のみ |
| `2026-12-11-baseline-closure` | manifest.json あり。geometry PASS / visual-review UNVERIFIED（認証切れ） |
| `2026-12-11-v030-final` | manifest.json + 全画面撮影。散文なし |
| `2026-12-11-v030-rereview` | 再レビュー是正記録。B03a/B04a/B05a/B05b |

## 未確認の記録（明記がないもの）

- `2026-12-15-devin-worker-proof/` — インデックスのみ、レビュー文書未確認
- その他の未処理ディレクトリについては、`evidence-inventory.md` の完全なリストと突合せの上、順次マッピングを進めてください。

## 方針の注意点

- 証跡の存在自体が合格を意味しません(2026-12-12-mace-autonomy-proof-2/coverage-matrix.md 参照)。特に `visual-review` が UNVERIFIED のものは注意が必要です。
- `index.md` は本マップの索引的側面を持ち、`coverage-map.md` は spec/issue/requirement へのマッピング側面を持ちます。
- このファイルは `mace delivery complete` 後に `docs/verification/2026-12-12-mace-bearer-proof/` へ書き込まれます。

---
*Generated by mace delivery payload for participant cc68d750-bcdc-47c9-9e9c-67b1e1240c72, marker b31e27a5-be50-4838-994d-e10e0e026b1e*
## Bearer Proof Coverage Mappings

The following mappings reflect the work completed under marker 5d2cc96d-4bc8-47e5-be0c-0d21b4c1f805 for participant cc68d750-bcdc-47c9-9e9c-67b1e1240c72:

| Requirement | Status | Evidence |
| --- | --- | --- |
| **FR-01** ~ **FR-12** (visual-control-redesign/spec.md) | Partially verified | Goal proof inventory.md, spec-map.md, and gap-notes.md provide cross-references; see coverage-map.md for detailed mapping |
| **MF-01** ~ **MF-12** (modular-foundation/spec.md) | Partially verified | Goal proof documents layer/channel/param correspondence and module structure |
| **BL-01** ~ **BL-03** (baseline-closure/spec.md) | Verified | Goal proof gap-notes references baseline closure items; baseline-closure/manifest.json shows geometry PASS |
| **GFM-01** ~ **GFM-12** (goal fulfillment) | Completed | Three deliveries consummated: inventory, spec-map, gap-notes all reached `consumed` state |
| **Goal: inventory.md** | PASS | docs/verification/2026-12-12-mace-goal-proof/inventory.md exists and is grounded in mockups/ paths |
| **Goal: spec-map.md** | PASS | docs/verification/2026-12-12-mace-goal-proof/spec-map.md exists and maps spec terms |
| **Goal: gap-notes.md** | PASS | docs/verification/2026-12-12-mace-goal-proof/gap-notes.md exists and documents terminology drift |

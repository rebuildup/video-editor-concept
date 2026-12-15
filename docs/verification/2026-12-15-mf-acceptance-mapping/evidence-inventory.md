# Modular Foundation 証跡 inventory (MF-01 〜 MF-12)

作成日: 2026-12-15

## 目的

`docs/concept/modular-foundation/spec.md` の MF-01〜12 と `docs/concept/modular-foundation/acceptance.md` の Fail/達成条件に対応する証跡を、`docs/verification/` 配下の記録・関連 PR・Issue から収集し、各項目の証跡状態と出典を一覧化する。

既存の verification 記録・正本は読み取りのみとし、改変・変更は行わない。

---

## 証跡対応マトリックス

| MF ID | 証跡状態 | ファイルパス / PR / Issue | 内容要約 |
| --- | --- | --- | --- |
| **MF-01** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (7行目)<br>PR #433, #439<br>Issue #420 (v0.3.0 M01) | 型スキーマと既定値の foundation-contract 確立。B01 で native def/inst、明示 ID、未知型拒否、legacy adapter を比較履歴へ隔離。model.js/params.js 現行経路で型スキーマが整合することの実測。 |
| **MF-02** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (8行目)<br>PR #433, #439<br>Issue #420 (v0.3.0 M01) | 同名・identity の一意性保証。owner/group/prop の明示 id、rename/reorder 不変、display 名 slug の廃止。channels id 経路で同一 channel の値が一貫して評価・変換経路から得られることの実測。 |
| **MF-03** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (9-10行目)<br>PR #434, #440<br>Issue #422 (v0.3.0 M03) | editor/parse 単一経路の確立。B02: strict schema + unified commit parser。B03: `.pv-e` 統一 NumberField。scrub/直接入力/commit/cancel/reset における符号・小数・step・境界・不正入力の局所操作テスト。clamp/reject の方針を定義して検証。 |
| **MF-04** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (11行目)<br>PR #435, #441<br>Issue #435 (v0.3.0 M04) | anchor/clip/造形の 6 条件 (maxSpread=0, clip=0) 実測。numeric-only anchor ≤1 CSS px、全桁/全軸/単位/操作領域の clip/overlap 0。既定幅と狭幅・広幅、負値・小数・4桁超・長い label/unit・1/2/3軸・同期/キー/readonly の組合せについて、通常300px級以上の幅で全桁読み取り可能であることの実寸比較ショット実測。 |
| **MF-05** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (12-13行目)<br>PR #434, #440<br>Issue #424 (v0.3.0 M05) | 同期/commit 状態の値の意味変化なしの実測。同期 on/off、比率維持、直接入力/drag、reset、key 操作の代表例と不正/非対応の拒否。1操作の結果が関連投影に一致し、独立 state matrix が機能することの実測。 |
| **MF-06** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (14行目)<br>PR #436, #442<br>Issue #422 (v0.3.0 M03) | 独立 module 追加の challenge 完了。B04: builtins/camera/blur を features/*.js へ移行、wave-wrap challenge で全投影実測。module file と fixture のみで inspector/timeline/graph/catalog が generic code の変更なしで成立することの証明。既存 module 無変更。 |
| **MF-07** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (15行目)<br>PR #436, #442<br>Issue #422 (v0.3.0 M03) | 特殊 editor / 局所 fallback の実証。B04: editor id 衝突は module 全体拒否、未知 editor は標準 cell + diagnostic。登録欠落/不正定義時の局所 fallback が他 module を破壊しないことの実測。必要のない汎用 loader は作られていないことの確認。 |
| **MF-08** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (16行目)<br>PR #437, #443<br>Issue #423 (v0.3.0 M04) | panel 再配置/複数 instance の実測。B05: 4 stage spec、dock/canvas shell、2 viewer instance(zoom 独立/time・selection 共有)、theme=paper、wsdrop/wsswap/wsaux。panel 交換/除去で他の panel に修正不要。同一 panel を異なる shell・複数 instance で再利用可能であることの実測。 |
| **MF-09** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (17行目)<br>PR #436, #442 (modules-contract)<br>Issue #424 (v0.3.0 M05) | command 投影の一致実測。B04 以前からの registry 経路を維持、modules-contract MF-09.* で menu/keyboard 一致を実測。同一 command の menu/toolbar/keyboard 投影の有効条件と操作結果が一致することの実測。機能追加時の波及差分が記録されていることの確認。 |
| **MF-10** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (18-19行目)<br>PR #437, #443<br>Issue #424 (v0.3.0 M05) | 独立 theme の差し替え実測。B05: theme=paper を同一 spec で差替、構造と操作不変。配色と構成の実寸比較、部品カタログ、採用テーマの根拠。FR-01/04/09 の視覚判断を別記とし、機能基盤の変更を視覚受入の代替にしないことの実測。 |
| **MF-11** | 実測済み | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (19行目)<br>PR #433-#437 area<br>Issue #424 (v0.3.0 M05) | 全 consumer 移行・旧経路撤去の完了。B01〜B05 で app/system の全 consumer を registry/channel-id/panel spec へ移行。`STRATA_MODULES.register` は app.html にゼロ、stage 関数 closure 撤去。旧経路・関連 CSS・検査・誤った文書参照が撤去され、catalog fixture が同一 registry から生成されていることの確認。 |
| **MF-12** | 実測済み (負例・比較) | `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` (20行目)<br>Issue #425 (v0.3.0 M06)<br>Issue #433-#437 area | 負例 15/15 が geometry-negative で reject(意味保存)されたことの確認。B02 strict parser が旧実装が受理した `12abc3`/`1.2.3`/NaN/不正 unit/成分不足/未知 choice/readonly commit を拒否したことの確認。B04 no-partial-register でも reject。freeze: M06 の 25 面比較は旧経路時点の記録として保持。B03/B05 の造形差分は B03/B06 shots で個別評価。追加/削除・交換 challenge が他機能の回帰なしであることの確認。 |

---

## 証跡出典一覧

### ファイル

- `docs/concept/modular-foundation/spec.md` — MF-01〜12 の要求原文 (17行目以降)
- `docs/concept/modular-foundation/acceptance.md` — MF-01〜12 の Fail 条件と達成条件/Proof (5行目以降)
- `docs/verification/2026-12-10-v030-b06/B06-ACCEPTANCE.md` — MF-01〜12 → ticket・証跡対応マトリックスと MS-01〜05 状態
- `docs/verification/2026-12-10-v030-b06/manifest.json` — 本証跡の再現 manifest
- `docs/verification/2026-12-10-v030-b03/B03-ACCEPTANCE.md` — B03 個別評価 (MF-04 関連)
- `docs/verification/2026-12-10-v030-b04/B04-ACCEPTANCE.md` — B04 個別評価 (MF-06〜09 関連)
- `docs/verification/2026-12-10-v030-b05/B05-ACCEPTANCE.md` — B05 個別評価 (MF-08〜10 関連)

### プルリクエスト

- **#418**: 標準契約・独立機能の基盤再構成を仕様化 (MF-01〜12 の基盤整理)
- **#420**: v0.3.0 M01: 責務・重複・依存 audit と最小契約の決定 (MF-01, MF-02)
- **#421**: v0.3.0 M02: Parameter foundation(MF-01〜05) (MF-01〜05 実装)
- **#422**: v0.3.0 M03: Independent features(MF-06/07/09) (MF-06, MF-07, MF-09)
- **#423**: v0.3.0 M04: Panel/workspace/theme composition(MF-08/10) (MF-08, MF-10)
- **#424**: v0.3.0 M05: Consumers migration and old path removal(MF-02/11/12) (MF-02, MF-11, MF-12)
- **#425**: v0.3.0 M06: Integration and acceptance(MS-01〜05) (MS-01〜05、MF-12 負例比較)
- **#433**: native def/inst、明示 ID、未知型拒否 (MF-01 関連)
- **#434**: strict schema + unified commit parser (MF-03 関連)
- **#435**: vec `.pv-e[data-ax]`、link slot 前置、tabular-nums (MF-04 関連)
- **#436**: builtins/camera/blur を features/*.js へ (MF-06 関連)
- **#437**: current 4 stage + catalog を compose 経路へ (MF-08 関連)
- **#438**: 是正統合・造形比較・最終候補の公開面更新 (B06 統合証跡)
- **#439**: legacy adapter を比較履歴へ隔離 (MF-01 関連)
- **#440**: unified commit parser (MF-03 関連)
- **#441**: vec `.pv-e[data-ax]` 詳細 (MF-04 関連)
- **#442**: wave-wrap challenge 全投影実測 (MF-06, MF-07 関連)
- **#443**: detailed follow-ups for B05/B06 (MF-08, MF-10 関連)

### イシュー

- **#525**: docs: modular-foundation 受入条件（MF-01〜12）と verification 証跡の対応分析 (本タスク)
- **#420**: v0.3.0 M01: 責務・重複・依存 audit と最小契約の決定
- **#421**: v0.3.0 M02: Parameter foundation(MF-01〜05)
- **#422**: v0.3.0 M03: Independent features(MF-06/07/09)
- **#423**: v0.3.0 M04: Panel/workspace/theme composition(MF-08/10)
- **#424**: v0.3.0 M05: Consumers migration and old path removal(MF-02/11/12)
- **#425**: v0.3.0 M06: Integration and acceptance(MS-01〜05)
- **#418**: v0.3.0: 標準化・プラグイン思考による Parameter / Workspace 基盤の再構成

---

## 状態の定義

- **実測済み**: 実際の検査・操作・画像比較によって条件が確認されている
- **部分的**: 一部の条件しか確認されておらず、残りは未検証
- **証跡なし**: 対応する証跡（ファイル/PR/Issue）が見つからない
- **推測での PASS は厳禁**: 証跡が不十分な項目を PASS として扱わない

---

## 未到達・注意事項

- **MF-12 の freeze 宣言**: B06 記録において「freeze 宣言・visualAcceptance は未実施」であることが明記されている (B06-ACCEPTANCE.md 58行目)。所有者受入待ちの PENDING 状態。
- **theme/topology 最終採用**: paper theme・canvas topology は暫定採用のまま (B06-ACCEPTANCE.md 59行目)。
- **release→main 未承認**: 本記録はそれらを実施しない (B06-ACCEPTANCE.md 3行目)。
- **所有者受入とagent記録の区別**: 本記録は agent 側の統合証跡であり、所有者本人の受入を構成しない (B06-ACCEPTANCE.md 61行目)。

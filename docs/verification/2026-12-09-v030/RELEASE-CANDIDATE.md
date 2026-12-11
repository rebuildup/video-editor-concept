# STRATA v0.3.0 release-candidate 検証記録

v0.3.0 の freeze 候補の統合記録。T05–T08(#399–#402)と modular foundation 再構成(#418/#432、M01–M06 + B01–B06 + 再レビュー契約)を `release-0-3-0` へ依存順に統合した現行候補を対象とする。履歴としての各段階の証跡は `docs/verification/` 配下の各日付 directory に残る。

## 対象 SHA の区別

| 区分 | 値 |
| --- | --- |
| freeze candidate | 検証済み基準 `f769136` (#450 merge)。公開範囲記録のみの変更を含む release PR HEAD を正式候補とする |
| 全画面証跡の撮影 source | UI tree `675605d` — `docs/verification/2026-12-11-v030-final/` の 25 case はこの tree から撮影(docs のみの差分を含む head で再撮影した 4 件を含む) |
| v0.2.0 baseline | tag `v0.2.0` @ `20ce6eb0fc0b2a2abd6ac5b714ce0cb395f86929` |
| 統合状態 | ticket PR 全件 merge 済み。`release→main` は未実施(2026-12-11 公開承認取得済み) |
| visualAcceptance | **DEFERRED** — 今回の公開範囲承認済み。未受入視覚要求は #451 に継続 |

## 統合の流れ

| 段階 | issue | PR | 内容 |
| --- | --- | --- | --- |
| T05 canonical docs + 全 current surface 刷新 | #399 | #407 | theme/topology 実寸比較、R01-THEME、semantic slot 適用 |
| T06 検出契約差分 + 負例 | #400 | #408, #414 | geometry-check ルール追加、負例 fixture |
| T07 future concepts 引継ぎ | #401 | #413 | FC-01〜13 ledger |
| T08 freeze proof 準備 | #402 | #412, #417 | 全画面 before/after、release notes、README media |
| freeze blocker 修正 | #415 | #416 | R03d value clipping 修正 |
| M01 audit/契約 | #420 | #426 | 責務・依存 audit、最小契約決定 |
| M02 Param foundation | #421 | #427 | MF-01〜05 実装 |
| M03 独立機能 | #422 | #428 | MF-06/07/09 module・editor・command |
| M04 panel/theme | #423 | #429 | MF-08/10 shell/theme composition |
| M05 consumer 移行・旧経路撤去 | #424 | #430 | 全 consumer を channel-id 評価へ移行 |
| M06 統合・受入証跡 | #425 | #431 | 25 面 freeze、MF→proof 対応 |
| B01 native typed ParamDef/Instance | #433 | #439 | 型付き def/inst 正本化 |
| B02 strict schema + unified commit parser | #434 | #440 | 入力検証強化 |
| B03 parameter row/editor 再設計 | #435 | #441 | `.pv-e` 単一 primitive、link slot |
| B04 built-in 独立 module 化 | #436 | #442 | `mockups/features/` 独立 module |
| B05 current 全 surface panel spec 移行 | #437 | #443 | compose() 経路統一 |
| B06 統合証跡・公開面更新 | #438 | #444 | manifest、docs/media、release notes |
| 再レビュー B04a/B05a/B05b/B03a | #432 | #445 | capability.transform、shell-layout、ADOPTED_IA、link slot |
| 再レビュー B03b 同期意味契約 | #432 | #446 | link を編集連動と評価依存に分離 |
| T08 最終統合(docs/証跡) | #402 | #447, #448 | 最終全画面証跡・RELEASE-CANDIDATE/NOTES 統合・blank shot 再撮影 |

## ゲート結果(candidate `675605d` で実測)

| gate | 結果 | 証跡 |
| --- | --- | --- |
| `mise run check`(check:skills) | PASS | vendored-skills-contract |
| `bun run check:geometry` | PASS | variant default / current / canvas / dockwin / signal 全 stage(composite/animate/finish/review/catalog 含む) |
| foundation-contract | 61/61 PASS | MF-01〜05・B01〜B03b の契約試験(型・評価・commit・layout・link 意味) |
| modules-contract | 34/34 PASS | MF-06〜09・B04 challenge(module+fixture のみで全投影) |
| panels-contract | 41/41 PASS | MF-08〜10・B05a layout 6 面・B05b state-match 5 面 + catalog |
| negative fixtures | 16/16 PASS | `shell-collapse` を含む全 defect が期待 rule ID で reject。`val-clip`/`prop-anchor` の rule 独立を確認 |
| T08 画像 integrity | PASS | 25 cases = 25 shots、19 before images。`docs/verification/2026-12-11-v030-final/`。capture は readiness 契約(schema v2: load+fonts+sprite 解決+painted bbox+request 監視+parity byte 一致)で実施し、不完全 render は reject される |

## MF / MS 対応状況

`docs/concept/modular-foundation/acceptance.md` の MF-01〜12・MS-01〜05 は B06(#438)の `B06-ACCEPTANCE.md` で ticket・証跡対応済み。主な対応:

- MF-01〜05(型・評価・編集・layout・同期): foundation-contract で機械検証。B03b で link の意味契約(編集連動のみ、評価依存なし)を確定
- MF-06〜07(独立 module・editor): builtins/features の独立 file + add-only challenge で実証
- MF-08〜10(panel/shell/theme): compose() 経路へ全 current surface 移行、shell-layout 契約、theme 差替機構
- MF-11〜12(旧経路撤去・検出): `GRAPH_PROPS`/`PARAM_KEY`/`propValueAt`/`pgVec`/`pvVec` 二経路等を撤去、catalog も同一 registry
- MS-01〜05(統合基準): M06 で 25 面 freeze と差分記録

## FR / SC / FC 対応状況

| 区分 | 状態 | 根拠 |
| --- | --- | --- |
| FR-01〜12 機械検出項目 | 検出・証跡あり | `docs/concept/visual-control-redesign/acceptance.md` の M/V/S/O 区分。geometry-check + 負例 16 件 |
| FR-01/FR-09 等の視覚判断項目 | 実装済み・**所有者未受入** | V/S/O review 項目。agent 側 pixel 評価は受入の代替にしない |
| SC-01〜05 | 機械検出・証跡は揃った。**SC-05(所有者受入)は PENDING** | 下記 reviewer/owner 区分 |
| FC-01〜13 | 全件 Deferred / design pending を維持 | `docs/verification/2026-12-09-v030-t07/FC-LEDGER.md`。今回の採用構造が将来設計を狭めないことを確認済み |

## Reviewer 記録と所有者受入の区別

- **独立 reviewer(agent/ChatGPT 系)の記録**: `b4fa295` candidate review(#402 comment、2026-12-09)は独立 reviewer による中間レビューであり、**所有者受入ではない**。その後 `476e9e3`/`a7098c0`/`675605d` の各再レビューも同様に reviewer コメントとして記録されている
- reviewer が確認した事項: numeric-only anchor と値完全表示の両立、Finish scope layout の current/canvas/dockwin 維持、PROJECT names/durations・ruler modes の保持、B01〜B06・B04a/B05a/B05b/B03a/B03b の各是正
- reviewer が受入れなかった/判断を残した事項: FR-01/FR-09 の視覚差異化、SC-05、テーマ最終採用、topology 最終採用
- **公開範囲承認: 取得済み**。全画像の最終視覚判断・恒久 theme/topology 採用は未受入。

## 既知の制限・未検証

- animated axis への commit は `inst.value` を更新するが、評価は各 axis 自身の curve を優先する — mockup の宣言済み scope(B03b 受入記録に明記)。実編集 engine の keyframe 書込み同期は非対象
- テーマは暫定無彩色 role 構成(`R01-THEME.md` の受入待ち)。paper theme は機構検証のみで採用案ではない
- topology は canvas 暫定採用、dockwin は fallback 保持(ADR-0008 provisional)
- `?pinfo=1` の詳細 metadata clipping、`tlops` layer 名の省略表示 — 全文は Item Info / pselect card / title 属性で到達可能だが視覚品質として未解消。最終 owner 判断事項
- FC-01〜13 は全件 Deferred / design pending
- `main` への統合・GitHub Release/tag 発行は全て未実施

## 公開面の更新

- `docs/media/` 10 枚を現行モックアップ(variant=current)から再生成(`scripts/mockups/capture-readme.mts`)— B03b で graph channel 一覧・catalog timeline 投影が更新されたため 3 点を再撮影済み
- README の掲載画像出典記述を v0.3.0 候補へ更新し、本記録へリンク。Modular foundation 正本と ADR-0009 を公開文書へ追加
- `docs/verification/2026-12-09-v030/RELEASE-NOTES.md` を GitHub Release 本文の正本とする(発行は承認後)
- `docs/verification/2026-12-11-v030-final/` — 現行候補 `675605d` の全画面証跡 25 case(同一 UI tree からの再撮影。T08 歴史証跡・増分証跡は歴史として保持)

## 公開範囲の決定（2026-12-11）

所有者指示「なら一旦収束させてリリースして」により v0.3.0 の freeze・main 統合・タグ/Release 発行を承認。名称は Modular Foundation & Control Redesign。現 UI は今回の公開範囲に限り採用する。全視覚要求の達成や恒久 theme/topology の採用ではない。独立レビューと所有者の全画像受入を区別し、未達要求は [#451](https://github.com/rebuildup/video-editor-concept/issues/451) へ継続する。元の FR/SC/MF/MS/FC 契約を保存し、#409 は独立 backlog とする。公開操作の実績は #402 に記録する。

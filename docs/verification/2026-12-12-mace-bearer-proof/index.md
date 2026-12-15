# docs/verification/ 索引

`docs/verification/` 配下の全 111 記録ディレクトリ(2026-11-30〜2026-12-15)を対象にしたトップレベル索引。各記録は日付 prefix のディレクトリに証跡画像・計測 JSON・レビュー文書をまとめたもので、記録ごとに形式が異なる。判定・根拠は各記録自身を参照すること。棚卸しの詳細は `docs/verification/2026-12-12-mace-autonomy-proof-2/evidence-inventory.md` に全記録のファイル索引がある。

## 推奨読書順

1. **現状のギャップ把握**: `docs/verification/2026-12-12-mace-autonomy-proof-2/index.md` — baseline-closure(BL-01〜03)の受入充足度を「充足 0・部分 3・証跡なし 0」と判定した最新の集約。続けて同ディレクトリの `coverage-matrix.md`(条件×証跡)と `evidence-inventory.md`(全記録の棚卸し)。
2. **BL-01〜03 の直接証跡**: `docs/verification/2026-12-11-baseline-closure/` — `manifest.json` と `before/`・`after/` の計測・画像。散文の受入文書はなく manifest と画像が正本。
3. **直近の統合受入**: `docs/verification/2026-12-11-v030-rereview/REREVIEW-ACCEPTANCE.md`(#432 再レビュー B03a/B04a/B05a/B05b の是正証跡)、`docs/verification/2026-12-11-v030-b03b/B03B-ACCEPTANCE.md`。
4. **v0.3.0 freeze 候補の統合記録**: `docs/verification/2026-12-09-v030/RELEASE-CANDIDATE.md` と `RELEASE-NOTES.md`、統合後の全画面撮影は `docs/verification/2026-12-11-v030-final/`(manifest.json + before/after shots)。
5. **v0.3.0 作業単位の証跡**: `docs/verification/2026-12-04-v030-baseline/FINDING-INVENTORY.md`(T01)から `docs/verification/2026-12-09-v030-t08/` まで時系列に読む。
6. **モック検証の履歴**: `docs/verification/2026-12-02-strata-final/STRATA-FINAL.md`(#332 受入候補)→ `docs/verification/2026-12-03-v020/VERDICT.md` → 以降の feature 別記録。

## テーマ別分類

### A. 集約・監査記録(索引系)

- `docs/verification/2026-12-12-mace-autonomy-proof-2/` — BL 条件×証跡マトリクスと全記録の棚卸し
- `docs/verification/2026-12-12-mace-goal-proof/` — mockup inventory・spec-map・gap-notes(mockup 側の語彙と spec 対応の監査)
- `docs/verification/2026-12-15-devin-worker-proof/REPORT.md` — mockups の viewport meta 監査

### B. baseline-closure(BL-01〜03、#454 系)

- `docs/verification/2026-12-11-baseline-closure/` — BL-01〜03 の before/after 計測と画像(manifest.json のみ)
- `docs/verification/2026-12-12-mace-autonomy-proof-2/` — 上記の受入判定

### C. v0.3.0 release 統合・受入

- `docs/verification/2026-09-v030/` ではなく `docs/verification/2026-12-09-v030/` — RELEASE-CANDIDATE / RELEASE-NOTES
- `docs/verification/2026-12-10-v030-m06/` — modular foundation M06 統合受入(M01〜M05 の統合)
- `docs/verification/2026-12-10-v030-b03/` `b04` `b05` `b06/` — B03〜B06 の造形改善受入(B03a〜B03b 系を含む)
- `docs/verification/2026-12-11-v030-b03b/`、`docs/verification/2026-12-11-v030-rereview/` — 再レビュー是正
- `docs/verification/2026-12-11-v030-final/` — 最終統合候補の全画面撮影(manifest + shots、散文なし)

### D. v0.3.0 作業単位 T01〜T08

- `docs/verification/2026-12-04-v030-baseline/`(T01, finding inventory)、`2026-12-04-v030-t02/`(theme 比較案)、`2026-12-04-v030-t03/`・`2026-12-04-v030-t04/`(文書なし、JSON/画像のみ)、`2026-12-05-v030-t05/`(R01 theme)、`2026-12-06-v030-t06/`(検出契約・負例 coverage)、`2026-12-09-v030-t07/`(FC-01〜13 ledger)、`2026-12-09-v030-t08/`(文書なし、manifest + shots)

### E. 公開面・デザインシステム・旧リリース

- `docs/verification/2026-12-02-strata-final/`、`2026-12-02-strata-ux*`(round2〜4 含む)、`2026-12-02-design-variants/`、`2026-12-02-signal-variant/`、`2026-12-02-slate-variant/`、`2026-12-02-component-system/`、`2026-12-02-composition-audit/` — visual-control-redesign 系の受入・variant 比較
- `docs/verification/2026-12-03-public-surface/`、`2026-12-03-release-candidate/`、`2026-12-03-strata-v16*`(r2〜r5)、`2026-12-03-v020/` — v0.2.0 公開面と strata v16 系
- `docs/verification/2026-12-02-status-aids/`、`ctx-state`、`tool-*`、`menubar-animation`、`snap-toggle` など UX 細部の検証

### F. mockup feature 別検証(2026-12-02 batch、約 70 記録)

機能・領域ごとの単発検証。`docs/verification/2026-12-02-<name>/` に 1 機能 1 記録の形式で、各記録は `*.md` + webp/png 証跡。

- graph 系: `graph-ease` `graph-fit` `graph-fitall` `graph-fitsel` `graph-inout` `graph-options-menu` `graph-prop-click` `graph-props-zoom` `graph-ref` `graph-wave`
- viewer 系: `viewer-chan-roi` `viewer-grid` `viewer-guides` `viewer-layout` `viewer-lock` `viewer-snapshot` `viewer-zoom` `preview-panel` `preview-quality` `preview-res`
- timeline 系: `timeline-footer` `timeline-footer-groups` `timeline-markers` `timeline-navigator` `timeline-switches` `timeline-unit` `layer-markers` `layer-markers-catalog`
- project 系: `project-cols-toggle` `project-columns` `project-footer` `project-item` `project-search` `project-sort`
- path/motion 系: `motion-path` `motion-path-catalog` `path-tangents` `path-tangents-catalog`
- catalog/menu 系: `aids-catalog` `aids-menu` `draft-catalog` `auto-orient` `comp-fps` `comp-tabs` `effect-collapse` `effect-sliders` `time-count` `time-unit-feet` `time-unit-readouts` `unit-cycler` `toolbar-scroll`

### G. app 画面レビュー履歴

- `docs/verification/2026-11-30-app-r7`〜`r13`、`docs/verification/2026-12-01-app-r14`〜`r21` — `REVIEW.md`(+ r12 は `EVALUATION.md`、r21 は `PRO-EVAL.md`)と app/system/catalog 画面の webp、`reviews/*.json` の画像別レビューを持つラウンド記録

## 既知のギャップ

### spec 連携・受入基準を欠く記録

- `docs/verification/2026-12-12-mace-autonomy-proof-2/evidence-inventory.md` の全記録棚卸しでは、BL-01〜03 との対応が明記されているのは `2026-11-30-app-r*`・`2026-12-01-app-r*`・`2026-12-02-*` のほぼ全件が「対応明記なし / 未確認」で、直接対応は `2026-12-11-baseline-closure` のみ。visual-control-redesign の FR/SC や modular-foundation の MF/MS との ID 対応を本文に持つ記録も T 系・B 系を除き少ない。
- `2026-12-02-*` の feature 記録群は「変更が画面に現れた」ことの証跡であり、受入条件・判定基準を明記した文書を持たないものが多い。`2026-12-02-strata-final/STRATA-FINAL.md` のように Issue 受入条件へ対応付ける記述があるものと、単なる before/after 画像のものが混在する。

### 散文・索引を欠く記録

- Markdown を持たないディレクトリ: `2026-12-04-v030-t03`、`2026-12-04-v030-t04`、`2026-12-09-v030-t08`、`2026-12-11-baseline-closure`、`2026-12-11-v030-final`。これらは manifest.json・計測 JSON・画像のみで、記録の意図は manifest の記述に依存する。
- 記録形式に共通様式がない: `REVIEW.md` / `EVALUATION.md` / `PRO-EVAL.md` / `*-ACCEPTANCE.md` / `COVERAGE.md` / `FC-LEDGER.md` / `VERDICT.md` / `manifest.json` のみ、が混在する(`evidence-inventory.md` の「記録形式」節)。
- `index.webp` は多くの記録でサムネイル画像であり、索引文書ではない。

### 判定上の注意

- `2026-12-12-mace-autonomy-proof-2/coverage-matrix.md` により BL-01〜03 はすべて「部分」判定で、`2026-12-11-baseline-closure/manifest.json` の visual-review は認証切れで UNVERIFIED。証跡の存在は合格を意味しない。
- `docs/verification/2026-12-12-mace-goal-proof/inventory.md` は `mockups/` 側の棚卸しであり `docs/verification/` の索引ではない。本 index.md がその役割を補う。

## Mace Bearer Proof - Participant cc68d750-bcdc-47c9-9e9c-67b1e1240c72

- **Marker**: 5d2cc96d-4bc8-47e5-be0c-0d21b4c1f805
- **Status**: closed generation=5 revision=17
- **Participant ID**: cc68d750-bcdc-47c9-9e9c-67b1e1240c72
- **Transfer History**: 
  - Generation 3: activation-dd63875a-dda3-4e75-916b-e897a11ab81d (bearer takeover to opencode)
  - Generation 4: activation-efa0397a-69f6-4dc7-ae2f-2b3b123e8736 (ownership transfer)
  - Current: Generation 5 (closed)

- **Objective Anchors** (from activation objectives):
  1. docs/verification/2026-12-12-mace-goal-proof/inventory.md exists, non-empty, and grounded in repository files
  2. docs/verification/2026-12-12-mace-goal-proof/spec-map.md exists, non-empty, and grounded in repository files
  3. docs/verification/2026-12-12-mace-goal-proof/gap-notes.md exists, non-empty, and grounded in repository files
  4. Exactly three deliveries; heterogeneous codex exec, opencode run, devin -p workers; exercise and recover from startup failure
  5. Run detached governance with specified intervals; perform uninterrupted verification for at least three minutes and respect bearer transfer
  6. Bearer verifies artifacts, records evidence, commits, pushes, opens PR to release-0-3-1, and finishes goal

- **Verified Artifacts**:
  - `docs/verification/2026-12-12-mace-goal-proof/inventory.md` — Mockup inventory of STRATA concept mockups under `mockups/`, citing actual file paths and variant CSS files
  - `docs/verification/2026-12-12-mace-goal-proof/spec-map.md` — Cross-reference map of docs/concept/ specs against visual-control-redesign FR-01~12 and modular-foundation MF-01~12
  - `docs/verification/2026-12-12-mace-goal-proof/gap-notes.md` — Terminology drift and uncovered areas between mockup screens and concept specs

- **Governance**: `mace govern tick --detach` drove bearer-stall detection; transfers respected; bearer gen reached 5

- **Commit**: ca7eb88 on branch 513; PR targeting release-0-3-1

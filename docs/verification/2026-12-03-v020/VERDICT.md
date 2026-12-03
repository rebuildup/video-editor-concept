# v0.2.0 #388 判定文書

対象は branch `388` / PR #389。契約は `docs/concept/design-system.md` §5.8 と §5.4.0/§5.5、検出系は `scripts/quality/geometry-check.mts`。

## 判定

- `mise run check`: PASS
- `bun run check:geometry`(current): PASS — `geometry-after.txt`
- `bun scripts/quality/geometry-check.mts --variant baseline`: PASS
- 欠陥注入(`/tmp/mockups-defect`): FAIL(期待どおり)— `defect-injection.txt`。`decorative-lines` と `optional-geometry` を検出
- 変更前 mockups(`2e2564b`)へ現行 contract を適用: FAIL(期待どおり)— `geometry-before-check.txt`。101 violations。`decorative-lines` と `optional-geometry: head width 240/240 vs 320/320` を含む
- 座標実測: `geometry-facts-before.json` / `geometry-facts.json`(15 stages)

## 独立視覚レビュー

- `scripts/quality/visual-review.sh`(claude CLI)は auth 失効で全件 `unverified`(`after/reviews/`)
- `codex-cli` の read-only 独立レビューを `after/reviews-codex/` に保存。結果は 6 approve、`system-full` のみ minor request-changes
- `system-full` の指摘は DOM 実測で font label 非 truncate を確認。graph 末尾時刻ラベルの右揃えは plot 端 overflow 回避の既存対策(`app.html`)と一致する

## 画像

- before: `docs/verification/2026-12-03-v020/before/`
- after: `docs/verification/2026-12-03-v020/after/`

## 残課題

- claude CLI auth 復旧後に `visual-review.sh` を再実行して `after/reviews/` を更新する
- `system-full` の minor 指摘は full-page capture の判読限界と既存 overflow 対策が主因。必要なら catalog specimen の時刻ラベルを micro tweak する
- Impeccable は ADR-0007 で不採用(責務重複・routing 迂回・security audit)

## 追補 — 四辺枠・PropertyRow 任意要素契約(2026-12-03 継続)

- 契約: design-system §5.8 に四辺枠(操作面・媒体・viewer chrome・計測プレートのみ)と PropertyRow 任意要素の固定 slot 規則を追加。§5.5.1 に `decorative-frames` / `pv-read` 検査を登録
- 検出: `geometry-check.mts` に `decorative-frames`(全要素+pseudo の四辺枠を allowlist 走査)と `pv-read`(read-only 値の編集 affordance 禁止)を追加。`value-chrome` は四辺 border を検査
- 実測: `geometry-facts.json` を更新。`bun scripts/quality/geometry-check.mts` PASS
- 欠陥注入: `/tmp/mockups-defect2` で `.section` 四辺枠・`.p-value` 枠復活・`pv-read` への chevron/`editable` 混入を注入し、`defect-frames.txt` が `pv-read` / `decorative-frames` / `value-chrome` を検出することを確認
- catalog 適用: `geometry-check.mts` が `system.html` を 16 番目の stage `catalog` として検査するよう拡張(`viewport-fit` のみ免除 — catalog は縦積み一覧のため)。ruler は `.tl-ticks` 単位、PropertyRow の整列単位は `.spec/.specimen` を最短の操作面として扱う。current で PASS、defect2 で `catalog` 含む 201 violations を検出(`defect-frames.txt`)
- 原寸画像比較: `defect-frames/` に 1600x900 / DSF1 の lossless WebP を保存。`defect-app-composite` vs `clean-app-composite`、`defect-system-full` vs `clean-system-full`(catalog の注入は fold 以下のため full-page で比較)
- ADR-0007: 専用 Skill の代替導入を再評価し、新規導入なし(visual-review は watch、functional-aesthetics-review は未 release、unslop は installable Skill ではない)を記録

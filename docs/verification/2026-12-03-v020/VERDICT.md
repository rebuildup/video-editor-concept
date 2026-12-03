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

## 追補 — AI Slop 評価と造形改善(2026-12-03 継続)

- Skill: aude-skills を v0.15.2 へ更新(v0.15.1→v0.15.2 の差分は未採用の worktree-workflow のみ。採用 12 Skill の内容は不変)。`skills update` が pack 全件を誤って追加したため、未採用 14 Skill を lock と `.agents/skills/` から除去し直した
- 専用 Skill: `.devin/skills/ui-slop-review/SKILL.md` を project-local に作成し、AGENTS.md の能力表へ登録。判定基準は `scripts/quality/ai-slop-spec.md`
- 独立評価: v0.1.0(tag `v0.1.0` の worktree)の全実画像 7 枚を codex-cli で slop-spec 評価 → `v010-shots/reviews-slop/*.json`。major 4 件(footage thumbnail の palette-swap、scope trace の illustrative 感、catalog の均一カード化、specimen 外周線の乱用)と minor 複数を抽出
- 正本化: `design-system.md` §5.8.1「造形品質(AI Slop)の判定基準」を追加
- 実装改善:
  - `comp-art.js`: footage thumb を ridge(風景)/studio(室内)/forest(林間)の別構図へ。scope waveform/parade に決定的 hash noise を付与
  - `ui.css`: `.cat-grid` を `align-items: start` + 内容高へ、`.cat .specimen` を `bg-raised` + 外周線撤去、`.tl-colhead .cg` を `ink-secondary` へ、`.layer-bar` border alpha を 38%→30%
  - `index.html`: `.idx-lede h2` に `text-wrap: balance`
- Proof: `v010-shots/`(公開版 v0.1.0)と `improved-shots/`(改善後)を同一手順で撮影。`geometry-check` は改善後も PASS
- 改善後レビュー: `improved-shots/reviews-slop-improved/`。v0.1.0 で major だった footage thumb の palette-swap・catalog の均一カード化・specimen 外周線乱用は解消(thumb は 3 構図に分離、card は内容高 + surface 段差へ)。scope trace は noise 強化後も reviewer が「generic line chart」と評価する major が残り、timeline の layered framing・switch の scan hierarchy など構造的な major が新たに顕在化した。これらは本 round の範囲を超える継続課題として記録し、合格扱いしない

## 追補 — 反復レビューと構造改善(2026-12-03 継続・第2ラウンド)

- Skill の横断化: `ui-slop-review` を `.devin/skills/` から `.agents/skills/` へ移し、AGENTS.md の参照を更新(project-local Skill であり vendored 契約の対象外。`vendored-skills-contract: PASS`)
- 独立レビュー体制: claude CLI は billing で利用不可、codex-cli は usage limit(21:48 JST 解除)のため、`agent opencode minimax`(MiniMax-M3、画像入力対応・実装と別系統)で `reviews-slop-r5`〜`r10` を実施。r5 で codex が出した major(clip 名・測定値・footer の低コントラスト、index 下部ナビの弱さ、swatch の 7+1 孤立、catalog の疎区画の空き)は全て構造修正済み
- 構造修正:
  - `ui.css`: `.bar-label`/`.tl-foot`/`.g-val-tick`/`.g-time-tick`/scope 系の読み取り文字を ink-primary/secondary へ、`.layer-bar` の label scrim を video/audio に限定、filmstrip の frame 罫線を 0.35→0.18、`.swatches.sw6/sw8` で固定個数の列数を明示、`.cat-grid.cols-2`(標本数に応じた列数)と `.cat-grid.plates`(参照データを bg-sunken に沈める)を追加、`.tok-cell` の二重罫線を撤去し 3-cell banding を child 位置ずれごと修正、`.cat h2` に section 間余白
  - `index.html`: workspace 名を text-sm へ、既定面 Composite を accent で識別、sidebar 本文を ink-primary へ
  - `comp-art.js`: title card の空を紫→橙 gradient から「field-guide 図版」(紙地・ノート罫線・彫り線の稜線・rust の日輪記号)へ再構成し、ridge thumb/filmstrip も同じ様式へ統一。sun の放射 glow を減衰
- 判定: r10 時点で approve 2(app-animate, index)/ request-changes 5。残る major は (a) program monitor 内の作品 artwork を「装飾モチーフ」と読む指摘 — artwork は UI chrome ではなく被写体であり、sunset gradient・paper plate の 2 案とも同種の指摘を受けたため、作品の art direction として field-guide 版を維持する判断を記録、(b) timeline の層色・clip 形状の均一さ — label 色は層分類の機能色であり design-system の契約、(c) catalog 全体のカード均質さ — plates/cols-2/h2 強化後も reviewer は「specimen wall」自体を均一と評価。これらは契約適合とは別次元の主観的評価であり、これ以上の反復は reviewer 分散の中で収束しないため、現状を記録して区切る
- `geometry-check`: PASS(全 16 stage)、`mise run check`: PASS

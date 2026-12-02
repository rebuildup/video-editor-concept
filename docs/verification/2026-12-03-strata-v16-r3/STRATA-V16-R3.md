# STRATA §1.16 再設計 round 3 — レビュー指摘の解消証跡

Issue #347 の round 2 独立レビュー(PR #370 merge `0669c83` 後)で指摘された残存受入未達を解消した記録。before は merge 済み `0669c83` の実レンダリング、after は本 working tree。比較は同一制作データ・同一 viewport(1600×900)・同一 URL 条件。

## レビュー指摘と対応

| 指摘 | 対応 |
| --- | --- |
| Major: 非 keyable の diamond が残る(Source/Parent/Text/Font/Fill) | 原因は `body.variant-current` に `variant-${VARIANT}` が付くため、旧規則 `ui.css` の `:has(.p-value:not(.pv-read))` 一括 selector が current にも効いていたこと。旧規則を `html:not([data-variant="current"])` で旧 variant のみに scope し、current は descriptor の 3 状態(keyed icon / keyable diamond / 非対象は空白)だけから描く。geometry-check は class 検査に加え、`.p-stopwatch::before` の computed pseudo-element(content・border 幅)を実測して照合する(`affixState`) |
| Major: §5.4.3 と検証の不整合(全 panel の値右端固定・タブ下角 0 固定) | geometry-check を意味単位契約へ改訂。値の整列単位を「最も近い操作群(`.prop-cluster` → section → panel)」へ変更(`grpOf`/`prop-trail`)。tab は角丸の値ではなく「上辺が丸く、tab 面・継ぎ目(foot)・下の内容面が同色で輪郭が連続する」ことを computed style で検査(`tabCorners`)。Inspector は section 内の props を keyframe を持つ群(anim)と静的群(rest)に分け、anim 群を先に置き hairline で区切る(`prop-cluster`)。Transform を先頭、kind 固有 metadata、Masks/Effects を末尾に配置。正本 §5.4.3 にこの採用規則を 1 項追記 |
| 操作証拠: viewer 直接操作が Title 固定の基準値を全 layer に流用 | `ecProp(name)`/`xfVal`/`pair`/`base` で選択 layer ごとの基準値(Position/Rotation/Scale)を取り、ドラッグ差分をその基準へ書き戻す。full-frame の Footage は box が clamp され差分 0 となり誤値を書かない。`.pv-e` の入力→DOM 反映を `app-edit-commit` で撮影。tab の `:focus-visible` は `tabindex` がなく到達不能だったため、current の comp tab(vtabs)に `tabindex="0"` を付けて keyboard focus 可能にした(旧 variant の DOM は変更しない) |
| Minor: Audio 選択時に存在しない Masks/Effects 分の `EC 2 Closed` | `ecClosedCount` を実際に描画される section spec から導出するよう変更。Audio では閉じ数表示自体が出ないことを DOM で確認 |
| 参照分析の Figma 代替 | Figma.app は window が得られないため、公式 Help Center の公開資料(properties panel が右 sidebar・選択種類で section が変わる・Design/Prototype tab)を代替観測として `production-tool-selection-inspector.md` §3.1/§4 に記録 |

## 変更ファイル

- `mockups/css/ui.css` — 旧 `:has()` diamond 規則を旧 variant 限定に scope、`.prop-cluster` / `.prop-cluster.anim` の hairline 区切り
- `mockups/app.html` — `ecSectionSpecs`/`propCluster`/`ecOpenState`/`ecClosedCount`、`ecProp`/`xfVal`/`pair`/`base` による layer 別 drag 基準、vtabs の `tabindex`
- `mockups/system.html` — property-row 標本を anim/rest の prop-cluster 構造へ、workspace 標本の EC を新モデル(群分割・順序)へ
- `scripts/quality/geometry-check.mts` — 意味単位契約(`grp`/`clusters`/`tabCorners`/`affixState`)と `prop-cluster`/`keyable-affix` の computed 検査
- `docs/concept/design-system.md` — §5.4.3 に操作群の採用規則を追記
- `docs/research/production-tool-selection-inspector.md` — Figma 公式資料による代替観測

## 契約検証

`bun run check:geometry` — **PASS**(15 ケース、違反 0)。`mise run check`(vendored skills contract)も PASS。

V3 pass のケース: stage 基本 4 + `?layer=` 選択別 7 + solo-out / eco / ec / graph scoped 2。新規則は `prop-trail`(群内右端一致)・`tab-shape`(輪郭連続)・`keyable-affix`(computed ::before の 3 状態照合)・`prop-cluster`(anim 群は keyed 行のみ・静的群は keyed を含まない・anim が先)。

## DOM 実測(probe、1600×900)

- Title EC の `.p-stopwatch::before`: Position/Scale/Opacity=`on`(key icon・diamond なし)、Anchor Point/Rotation=`keyable`(diamond あり)、Text/Font/Fill/Parent=空白(diamond なし)
- Transform section: `prop-cluster.anim`(Position, Scale, Opacity)→ `prop-cluster`(Anchor Point, Rotation, Parent)の順。Source Text は単一静的群、Masks/Effects は末尾で既定 shut
- `?layer=Audio — VO_take3`: statusbar に `EC N Closed` が出ない(実 section のみで導出)
- `?layer=Footage — hero_001` で vsel drag: Position は `960,540` のまま(clamp により差分 0、Title の `4%,14%` を流用しない)
- Title で vsel drag: Position が `960,540` → `1046,583` へ書き戻る(基準値+差分)
- `.pv-e` に `57` を入力 → commit 後 DOM の値が `57` になる
- `.vtabs .tab` が `tabindex` 経由で focus でき、`:focus-visible` が一致する

## 状態遷移の証跡

before/after を同一 URL 条件で撮影。`before-vs-after-*.webp` は左=before(`0669c83`)、右=after(本 tree)。

| 状態 | before | after | 比較 |
| --- | --- | --- | --- |
| composite(Title 選択) | [before/app-composite](before/app-composite.webp) | [after/app-composite](after/app-composite.webp) | [比較](before-vs-after-app-composite.webp) |
| Footage 選択 | [before](before/app-composite-footage.webp) | [after](after/app-composite-footage.webp) | [比較](before-vs-after-app-composite-footage.webp) |
| Audio 選択 | [before](before/app-composite-audio.webp) | [after](after/app-composite-audio.webp) | [比較](before-vs-after-app-composite-audio.webp) |
| solo | [before](before/app-composite-solo.webp) | [after](after/app-composite-solo.webp) | [比較](before-vs-after-app-composite-solo.webp) |
| animate(graph) | [before](before/app-animate.webp) | [after](after/app-animate.webp) | [比較](before-vs-after-app-animate.webp) |
| graph scoped(Footage) | [before](before/app-animate-scoped.webp) | [after](after/app-animate-scoped.webp) | [比較](before-vs-after-app-animate-scoped.webp) |
| graph scoped(Audio) | [before](before/app-animate-audio.webp) | [after](after/app-animate-audio.webp) | [比較](before-vs-after-app-animate-audio.webp) |
| finish / review | [before](before/app-finish.webp) / [before](before/app-review.webp) | [after](after/app-finish.webp) / [after](after/app-review.webp) | [比較](before-vs-after-app-finish.webp) / [比較](before-vs-after-app-review.webp) |
| hover(値の操作面) | [before](before/app-hover-value.webp) | [after](after/app-hover-value.webp) | [比較](before-vs-after-app-hover-value.webp) |
| focus(編集面 `.pv-e`) | [before](before/app-focus-edit.webp) | [after](after/app-focus-edit.webp) | [比較](before-vs-after-app-focus-edit.webp) |
| vec hover(X/Y 面) | [before](before/app-vec-hover.webp) | [after](after/app-vec-hover.webp) | [比較](before-vs-after-app-vec-hover.webp) |
| section 展開 | [before](before/app-expand-section.webp) | [after](after/app-expand-section.webp) | [比較](before-vs-after-app-expand-section.webp) |
| 編集 commit(`.pv-e` 入力) | [before](before/app-edit-commit.webp) | [after](after/app-edit-commit.webp) | [比較](before-vs-after-app-edit-commit.webp) |
| tab focus | [before](before/app-tab-focus.webp) | [after](after/app-tab-focus.webp) | [比較](before-vs-after-app-tab-focus.webp) |
| catalog | [before](before/system.webp) | [after](after/system.webp) | [比較](before-vs-after-system.webp) |

## 撮影条件

- viewport 1600×900、deviceScaleFactor 1。playwright(Chrome channel)で PNG 撮影し `cwebp -lossless` で WebP 化
- before: `0669c83` の git worktree(port 8472)、after: 本 working tree(port 8471)。全状態で同一 URL パラメータ
- 操作状態(hover/focus/edit/expand/tab-focus)は playwright の実入力で遷移させてから撮影

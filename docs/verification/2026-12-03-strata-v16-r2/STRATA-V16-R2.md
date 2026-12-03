# STRATA §1.16 再設計 round 2 — レビュー指摘の解消証跡

Issue #347 の最新独立レビュー(PR #369 merge 後)で指摘された受入未達 5 系統を解消した記録。before は merge 済み `e9107f9`(release-0-1-0)の実レンダリング、after は本 working tree。比較は同一制作データ・同一 viewport(1600×900)・同一 URL 条件。

## レビュー指摘と対応

| 指摘 | 対応 |
| --- | --- |
| viewer overlay/path/graph が選択対象を反映しない | `viewerXf`/`vselStyle` を選択 layer の種類別に出し分け(Text=Title transform、Footage=full-frame、Shape=bounds)。`comp-art.js` は layer 名で art layer を対応付け、`soloName`/`hidden` で層別 opacity を制御。graph は選択 layer が curve を持たない時 `GRAPH_SCOPED` で Title の curve を見せず、keyed property 一覧 + 空状態を描く |
| inspector が fixture にない値・keyability を出す | `LAYERS` の各 layer に型付き prop descriptor(`XF()`/`AUD()`、`t`/`keyable`/`kf`/`sw`/`sl`)を持たせ、Inspector は descriptor からのみ描画。非 keyable(Source/Parent/Track Matte 等)に diamond・key icon を出さない。kind 別 section(Source/Rig/Audio/Timing)を実値で構成 |
| flex 並べ替えでは操作体系にならない | keyed(key icon)/keyable(細い diamond)/非対象(空白)の 3 状態 affordance、`pv-e` contenteditable 入力面、`pv-read` 読み取り専用、`pv-vec` 軸分割+link、section の open/shut を `?ec=`/`?eco=` で再現可能にした。timeline prop row の `pwatch` も同じ 3 状態を共有 |
| 参照分析に実観測がない | `docs/research/production-tool-selection-inspector.md` §3 に Blender 5.2.2 の実機観測を追記(観測方法・結果・写像・限界) |
| 証跡に操作遷移がない | hover/focus/edit/expand/tab-focus の状態遷移を after/before で撮影(下表) |
| geometry-check を §5.4.3 semantic-unit 契約へ改訂せよ | stage ループを `check(url, stage, expect)` に関数化し、`vsel-scope`/`ec-scope`/`ec-disclosure`/`keyable-affix`/`tab-shape`/`graph-scope` の契約と `?layer=` per-layer・solo-out・eco/ec の V3 ケースを追加 |

## 変更ファイル

- `mockups/comp-art.js` — layer 名対応の art 描画、solo/hidden の層別 opacity
- `mockups/app.html` — 選択 layer モデル、型付き prop descriptor、Inspector 全面再構築、graph scoped 表示、EC disclosure、`?layer=`/`?solo=`/`?eco=`/`?ec=`
- `mockups/js/ui-kit.js` — `pvE()`、`writeValue` の `.pv-e`/`.pv-unit` 対応、`pwatch.keyable`
- `mockups/css/ui.css` — §1.16 追記(keyable diamond、`.pv-e` focus、`.gc.na`/`.g-empty`、`vtabs`/`etabs` 親子角丸、`.tab:focus-visible`、prop-row-block padding)
- `mockups/system.html` — prop 標本に 3 状態 affordance・編集面・`pv-read`、graph scoped/empty 標本、tabstrip に `vtabs`/`etabs`、workspace 標本 EC を新モデルへ
- `scripts/quality/geometry-check.mts` — §5.4.3 契約への改訂
- `docs/research/production-tool-selection-inspector.md` — 実機観測 §3

## 契約検証

`bun run check:geometry` — **PASS**(15 ケース、違反 0)。`mise run check`(vendored skills contract)も PASS。

| ケース | 内容 |
| --- | --- |
| composite / animate / finish / review | stage 別の構造契約 |
| `?layer=` × footage / audio / null / adjust | 選択 layer ごとの inspector 行数・vsel・statusbar 一致 |
| `?layer=` + `vis:0` / matte / solo-out | 非表示・matte・solo の選択 scope |
| `?eco=` / `?ec=` | section の既定 open/shut |
| `animate:graph-audio` / `animate:graph-footage` | graph scoped(channel `.gc.na` + `.g-empty`、Title curve 非表示) |

## DOM 実測(probe、1600×900)

- `?stage=animate&layer=Footage — hero_001`: `.gc.na` ×2、`.g-empty` あり、`.vsel` ×1、statusbar `Selection: Footage — hero_001` と EC 対象が一致
- `?stage=composite&layer=Footage — hero_001`: `.vsel` ×1(full-frame overlay)、EC 11 行(Footage section + Transform)
- section 展開: `.section.collapsed .s-head` click で `section collapsed` → `section` に遷移
- `.pv-e` click で `document.activeElement` が編集面になる

## 状態遷移の証跡

before/after を同一 URL 条件で撮影。`before-vs-after-*.webp` は左=before(e9107f9)、右=after(本 tree)。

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
| tab focus | [before](before/app-tab-focus.webp) | [after](after/app-tab-focus.webp) | [比較](before-vs-after-app-tab-focus.webp) |
| catalog | [before](before/system.webp) | [after](after/system.webp) | [比較](before-vs-after-system.webp) |

## 参照分析

`docs/research/production-tool-selection-inspector.md` §3 に Blender 5.2.2 の実機観測(起動・keyframe 挿入・画面 capture・OCR 照合)を記録。証跡画像は `blender-5.2.2-observation.png`。Figma は window が得られず未観測として限界に明記。

## 撮影条件

- viewport 1600×900、deviceScaleFactor 1。playwright(Chrome channel)で PNG 撮影し `cwebp -lossless` で WebP 化
- before: `e9107f9` の git worktree(port 8472)、after: 本 working tree(port 8471)。全状態で同一 URL パラメータ
- 操作状態(hover/focus/edit/expand/tab-focus)は playwright の実入力で遷移させてから撮影

# STRATA 実画面 UX 再構成 — §1.15 受入証跡

結論: Issue #347 の Work Unit(#349 chrome/surface、#350 timeline、#351 inspector、#352 project/viewer/graph/review-finish + catalog 共有化)を `release-0-1-0` へ着地させ、§1.15 の受入条件に対する証跡を揃えた。current の実画面は chrome / panel head / canvas の 3 層空間規則と typed value・共有描画経路の上で再構成され、機能・時間・状態モデルの構造契約は維持されている。残課題は本書末尾に分離して記録する。

対象 SHA: `482abc0`(branch `353`。`release-0-1-0` HEAD `df0fc5a` = PR #357 merge + review side column の value 列整合修正)。本書と WebP はその working tree で撮影した。review stage のみ修正後に再撮影し、他 stage は当該 CSS が作用しないため同一画素である。

## 条件

- データ: `mockups/app.html` の共有モデル(Main_Comp、4 秒、29.97fps)。variant 間で機能・行モデル・時刻モデルを変えない
- viewport: 1600×900、deviceScaleFactor 1、lossless WebP
- stage: `composite` / `animate` / `finish` / `review`
- 操作状態: Solo は `?solo=Text — Title`、context menu は `?ctx=layer`、graph 状態は `?stage=animate&prop=scale&gmode=value&sel=1&interp=bezier`(stage preset と同一描画)
- 撮影: `playwright screenshot --channel chrome` + `cwebp -lossless`。catalog section は `system.html` の h2 区切りを clip した実寸標本

## 比較の基準(保存画像)

旧実装の比較には、新しい共有 DOM で variant を再描画した画像を使わず、過去に実際に撮影した保存画像を使う(§1.15)。

- 旧 current(コンポーネント体系採用時): `docs/verification/2026-12-02-component-system/`(`884a67a`)
- slate(前回の採用方向): `docs/verification/2026-12-02-slate-variant/`(`ad727f6`)

各 WebP は左が保存画像、右が今回の current(`482abc0`)の同一条件横並び。

| 状態 | 旧 current vs 新 current | slate vs 新 current |
| --- | --- | --- |
| composite | [prev-vs-current-composite](prev-vs-current-composite.webp) | [slate-vs-current-composite](slate-vs-current-composite.webp) |
| animate(graph) | [prev-vs-current-animate](prev-vs-current-animate.webp) | [slate-vs-current-animate](slate-vs-current-animate.webp) |
| finish | [prev-vs-current-finish](prev-vs-current-finish.webp) | [slate-vs-current-finish](slate-vs-current-finish.webp) |
| review | [prev-vs-current-review](prev-vs-current-review.webp) | [slate-vs-current-review](slate-vs-current-review.webp) |
| solo | [prev-vs-current-solo](prev-vs-current-solo.webp) | [slate-vs-current-solo](slate-vs-current-solo.webp) |
| layer context menu | [prev-vs-current-ctx-layer](prev-vs-current-ctx-layer.webp) | [slate-vs-current-ctx-layer](slate-vs-current-ctx-layer.webp) |

## 新 current の代表画面

- [app-composite](app-composite.webp) / [current-composite](current-composite.webp) — 通常の合成状態
- [app-animate](app-animate.webp) / [current-animate](current-animate.webp) — graph editor 状態
- [app-finish](app-finish.webp) / [current-finish](current-finish.webp) — scope 帯と render queue
- [app-review](app-review.webp) / [current-review](current-review.webp) — Preview / Info / Project Item と折りたたみ timeline
- [current-composite-solo](current-composite-solo.webp) — solo 状態
- [current-composite-ctx-layer](current-composite-ctx-layer.webp) — layer context menu
- [index](index.webp) — mockup 一覧
- [system](system.webp) / [system-full](system-full.webp) — component catalog 全体

### catalog 主要セクション(実画面と同一の描画経路で生成)

`mockups/js/ui-kit.js` が app.html と system.html の双方から参照され、timeline 行モデル・propRow・panelHead・pselect・footage 行・scope art を同一の builder で生成する。構造・状態・寸法の乖離は fixture の値だけに限定される。

- [Foundations](system-sec-foundations.webp)
- [汎用プリミティブ](system-sec-primitives.webp)
- [複合コンポーネント](system-sec-composite.webp)
- [映像制作固有コンポーネント](system-sec-video-components.webp)
- [ワークスペース](system-sec-workspace.webp)

## 契約検証(機能・時間・状態モデルの維持)

対象 SHA `482abc0` の working tree で実行。

- `mise run check`(= `bun run check` = vendored skills contract): **PASS**
- `bun run check:geometry`(`scripts/quality/geometry-check.mts`): **PASS**
  - composite / review: 13 head / 13 track 行の 1:1 対応、rulerMajors 5、prop value x 一致
  - animate: graph facts(prop value x・tab 一意性)成立
  - finish: rulerMajors 0(尺なし面)を期待どおり確認
  - review: Preview/Info/Project Item を含む右カラムの value 列が単一 x に整合(`482abc0` で修正。section 単位で grid を変えると列内で x がずれるため、カラム単位の `.review-side` grid で解決)
- variant regression: `?variant=slate` / `signal` / `baseline` 等の既存 variant で `check:geometry` が同一契約を通過することを WU4 で確認済み。current-only の変更は `body.variant-current` スコープまたは `CURRENT_V2` 分岐に限定

## 実画像による評価(造形・色彩・情報階層・操作体系)

外部レビュアー(agy)による反復レビューを WU1–WU4 の各段階と最終状態で実施し、指摘された concrete defect(bar 崩れ・scrim はみ出し・select 描画・scroll fade 未適用・histogram 目盛重なり等)は全て修正済み。最終状態の評価:

- **造形: pass** — chrome(濃い app 面)/ panel head(一段明るい chrome)/ canvas・ruler(sunken)の 3 層空間規則が全 stage で一貫。Viewer のマットウェル、typed value の型別造形、浮遊面の popover 規約が成立
- **色彩: concern(軽微)** — 無彩色階調 + 単一 accent の規律は保たれるが、非 solo トラックの減光・context menu disabled 項目・極小 ops アイコンのコントラストに改善余地(残課題 1・3)
- **情報階層: concern(軽微)** — Inspector の section/label/value 階層と Project Item の metadata 表示は成立。Timeline ops 列の無見出し、Review の INFO/PROJECT ITEM が左カラム情報と一部重複、graph 左側の dead space が残る(残課題 1・3)
- **操作体系: concern(軽微)** — 4 stage の workspace 切替・context menu・solo の導線は一貫。solo の非対象減光と解除導線、render queue の実行中状態表現、`IODS`/`Auto-Z` 等の略語に課題(残課題 1・2)

## 残課題(受入とは分離して記録)

1. **Solo 状態の feedback**(Issue #359) — 非対象 layer bar の減光・viewer/statusbar の solo 表示・ワンクリック解除導線がない。Timeline ops 10 アイコンの列見出し・`Title` の keyframe summary が `Layers` bar に出ない点も同系統
2. **Finish の scope/queue 精度**(Issue #360) — `RGB Parade` が実質 overlay 描画(名称か描画の修正が必要)、render queue の選択連動と `Rendering 65%` 時のボタン状態、`OUTPUT MODULE` との視覚的対応
3. **Review の固有価値**(Issue #361) — コメント・marker・承認状態など review 固有 UI がなく Info/Project Item が他画面と重複。`Spec` の codec は 300px 列の制約で ellipsis(意図した省略)
4. **細部のコントラスト**(#359・#361 に包含) — `Vignette`/`Mask_Path` の bar label、context menu disabled 項目、graph の `Auto-Z`/`IODS` 略語

## 未実施の検証

- キーボード操作・focus 順・モーション・レスポンシブ挙動の実機検証(静止画ベースの mockup のため範囲外)
- 外部レビュアー quota に依存する追加ラウンド(agy の反復レビューで代替。quota 状態を進行条件にしない)
- `playback-motion-path.mp4` 相当の画面収録(前回検証からモデル不変のため省略。必要なら `?play=1&vpath=1&vtan=1` で再撮可能)
- `release-0-1-0` → `main` のマージと正式リリース(明示承認待ち)

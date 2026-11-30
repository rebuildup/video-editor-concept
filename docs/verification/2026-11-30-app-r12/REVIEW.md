# r12 verification — release-0-1-0 @ 71fa593

対象 SHA: `71fa59314455a5d04457a6c961798dcaaf6b53da`(PR #91・#92 merge 後の release HEAD)
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP)

## 画像一覧

| file | 内容 |
| --- | --- |
| index.webp / system.webp / system-full.webp | index・カタログ viewport / 全ページ |
| app-composite.webp | Complex(workspace composite、展開プロパティ 27 行) |
| app-animate.webp | Animate(graph editor 表示) |
| app-finish.webp | Finish(Output Module + scopes、viewer は review 状態) |
| app-review.webp | Review(preview + info、viewer は review 状態) |
| app-ctx-layer.webp | layer context menu(右クリック対象選択 + ⇧⌘H/⌃M 表記) |
| app-ctx-prop.webp | property context menu(INTERPOLATION check が graphInterp に連動) |
| app-graph-hold.webp | `?interp=hold` — graph/inspector/timeline が全て 126% で一致 |
| app-graph-position.webp | `?prop=position` — Position X の graph |
| app-graph-speed.webp | `?gmode=speed` — speed グラフ |
| cat-foundations.webp | Foundations(surface/ink/label/spacing/type/radius/icons) |
| cat-primitives.webp | 汎用プリミティブ(button 3群・input・menu・ctx menu×2 等) |
| cat-composites.webp | 複合コンポーネント(section/property-row・effect-header) |
| cat-video-specific.webp | 制作固有(viewer×2・timeline・graph×2・effects・preview・info・render queue・scopes・waveform・project・appframe) |
| cat-workspace.webp | ワークスペース(statusbar・presets) |

## 今ラウンドの変更と検証

- **#86 行モデル改訂**(PR #90): 独立 kf 行を廃止し property 行に現在値 `.pval` と `.kfd` を同居。head/track 27 行 1:1。
- **#87 状態モデル単一化**(PR #91): `propValueAt(key,t)` が graph readout・Effect Controls・timeline `.pval` の唯一の評価器。Playwright で `interp={bezier,hold,linear}` × 3 面の一致を実測(hold=126% で統一)。ctx menu の INTERPOLATION check は `graphInterp()` 連動、右クリックは対象選択後に menu 表示、shortcut は mac glyph 統一。viewer は `viewer(authoring)` で finish/review を OUTPUT PREVIEW 状態に分離(`.vsel`/`data-ctx` 非表示を実測)。
- **#88 カタログ成熟**(PR #92): swatch hex・spacing・type・radius の表示値を `data-*` 属性 + computed value 解決で tokens.css に同期(ink-3 の旧値 drift を解消、`--info` alias も実解決値 `#5f8dff`)。spacing は flex-wrap で領域超過を解消、radius 標本を 72×44+radius-none に拡充、button を variant/size/state 群に再構成、ctx menu 標本を app 表記に同期、viewer review 標本追加。`.cat-grid` の `grid-column:1/-1` no-op を `.span-all`(`column-span: all`)で修正。comp-art 波形の両端 NaN polygon bug を修正。

## 実行した検証

- `bun scripts/quality/geometry-check.mts` — PASS(27 head/track row pairs、propValueX fact 維持)
- `mise run check` — PASS(vendored skills contract)
- Playwright DOM 実測 — token 値 22 swatch 全一致、specimen overflow 0、console error 0、ctx menu on-state、viewer authoring/review 分岐

## 未実施の検証(明記)

- **r12 画像自体の独立外部レビューは未実施**。claude(課金停止)・agy(quota 残 64h)・codex(usage limit、12/1 00:42 reset 予定)の全経路が利用不可。画像レビューの approve 取得は Goal の代替にしないため、構造・値の整合は DOM 実測で代替したが、造形・構図の独立評価は残課題
- 人間受入は未実施

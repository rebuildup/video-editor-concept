# Review — Issue #61 視覚レビュー第2ラウンド反映(2026-11-30, round 4)

`2026-11-30-app-r3` の独立画像レビュー指摘を反映した再撮影。

## 対象

- `mockups/css/ui.css` — search input のアイコン余白修正(padding-left 28px)、`.tab` nowrap、`.tl-head` スクロール同期用 overflow、layer-bar trim の内側配置、`.splitter::after` を軸方向に分離(ページ横幅 3px 超過を解消)、statusbar の ink-secondary 化、`.thumb.art` 追加、catalog grid プリミティブ(spec/spec-label/cat-grid/swatches/space-scale/type-scale/icon-grid/overlay-grid)
- `mockups/app.html` — Source Text を実内容 'FIELD NOTES.' に、'Bluriness'→'Blurriness' + 行 padding 統一、タブ 'Effects & Presets'→'Effects'、Audio フォルダ展開、Title_Sequence / hero_001 の選択状態、footage サムネイルをグラデーション art 化、viewer メタ文字のサイズ下限(9px)、timeline 高さ 260→292px
- `mockups/system.html` — カタログを spec-label + cat-grid の体系グリッドへ再構成。swatch を hex 付き 3 群(surface / ink・accent・semantic / label)に分割、spacing を実幅バー、type scale を tag+sample のペア行、icon を名前付き grid(51 点)、overlay 群を 7 枚の labeled card に分割、MenuBar dropdown を specimen 内に封じ込め、panel 系 specimen に padding 統一、Info 値のクリップ解消、GraphEditor に軸ラベル追加
- `mockups/icons.svg` — 未定義だった `i-reset` を追加
- `scripts/quality/visual-review-spec-catalog.md` — カタログ用レビュー spec を新設
- `scripts/quality/visual-review.sh` — agy 非依存の画像レビュー経路(claude CLI + dwebp)。現状 claude CLI の subscription auth が未更新のため unverified、auth 復旧後に有効化される想定

## 再現手順

```bash
scripts/mockups/capture.sh docs/verification/2026-11-30-app-r4
```

## 検証内容

### 幾何検証(DOM bounding box, 1600×900, playwright)

- app-composite: timeline head/track の行 y・h が全行一致 `[36,36,36,64,48]`、Audio 行は statusbar にクリップされない(y=814+h48 → 862 < 900)
- 全 4 stage で `.tab` の wrap/clip なし、search input の padding-left=28px でアイコン(右端 +24px)と非重複
- `documentElement.scrollWidth === 1600`(全 stage、旧 1603 から解消)
- system.html: 36 spec / 51 icon 描画、MenuBar dropdown が specimen 内に収まる、specimen 横 overflow なし、appframe specimen は 520px でクリップ

### 独立画像レビュー

- `agent review run --model claude-sonnet-5-5-medium`: 本ラウンド着手前に app-r3 の composite / system / system-full / app-animate をレビュー済み(verdict は Issue #61 に集約)。Claude/GPT weekly quota が 0% に達したため app-finish / app-review / index と本 r4 画像の再レビューは **unverified**(reset: 2026-12-04T02:31Z)
- `scripts/quality/visual-review.sh`: claude CLI subscription auth が失効(payments/billing 要更新)で session failed → **unverified**。auth 復旧後の再実行が必要
- 結論: 今回の視覚品質判定は幾何検証 + r3 レビュー指摘の反映確認まで。r4 の独立画像レビューは quota/auth 回復後に実施し、DOM 検証のみで合格扱いしない

## 残課題

- r4 全画像の独立レビュー(quota 回復後)
- Animate preset の Graph モード時にレイヤースタック文脈をどう見せるかの設計判断(reviewer からの suggestion、要プロダクト判断)
- `visual-review.sh` の claude auth 復旧(ユーザー側 billing/login 対応)

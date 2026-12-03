# Graph Properties / Auto-zoom 検証

対象 SHA: `72bde7d`(`feat: add graph properties list and auto-zoom`)

## 変更

- `?gprops=1` で graph editor の g-nav 下に対象 layer の animated property 一覧(Scale / Position X / Opacity の name + 現在値)を表示し、選択中の propKey を accent で示す
- `?gazoom=1` で value graph の縦軸を常に keyframe 値域へ fit する(AE の Auto-zoom graph height に対応)。`?gfit` の手動 fit とは別 toggle で、どちらかが on なら fit する
- graph nav に `Props` / `Auto-Z` control を追加し、status bar aid に `Properties` / `Auto-zoom` を追加する
- speed graph には auto-zoom を適用しない(実測 scale を維持)

## 証跡

- [app-graph-default.webp](app-graph-default.webp): 既定。value 目盛 40–140、property 一覧なし
- [app-graph-props.webp](app-graph-props.webp): `?gprops=1`。property 一覧表示、Scale が選択状態
- [app-graph-zoom.webp](app-graph-zoom.webp): `?gazoom=1`。value 目盛が 100–130 へ fit
- [app-graph-both.webp](app-graph-both.webp): 両方 on

## 検証

- Playwright DOM 実測(`?stage=animate`):
  - 既定: `.g-props` なし、value 目盛 `40/60/80/100/120/140`、aid なし
  - `?gprops=1`: `.gp` 3 件(Scale110% sel / Position X960px / Opacity100%)、Props `aria-pressed=true`、aid `Properties`
  - `?gazoom=1`: value 目盛 `100/110/120/130`、Auto-Z `aria-pressed=true`、aid `Auto-zoom`
  - 両方: property 一覧 + fit 目盛 + 両 aid
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

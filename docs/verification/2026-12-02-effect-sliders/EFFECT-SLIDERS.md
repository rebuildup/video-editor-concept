# Effect Sliders 検証

対象 SHA: `32132a6`(`feat: add effect control sliders and eyedropper`)

## 変更

- `?eslider=1` で連続量の値セルに mini slider track を追加。対象は代表行の Blurriness(24%) / Mask 1 — Opacity(100%) / Mask 1 — Expansion(0%)。数値は右に残し、track は accent で fill する
- Fill の色値に eyedropper icon(`i-drop` 新規)を既定表示。swatch が主、picker affordance が従
- status bar aid に `Sliders` を追加

## 証跡

- [app-effects-default.webp](app-effects-default.webp): 既定。slider なし、Fill に swatch + hex + eyedropper
- [app-effects-sliders.webp](app-effects-sliders.webp): `?eslider=1`。3 行に mini slider、aid `Sliders`

## 検証

- Playwright DOM 実測(`.tmp/check-eslider.mts`):
  - 既定: eyedropper あり、`.pslider` なし、aid なし
  - `?eslider=1`: slider は Mask Opacity(100%) / Mask Expansion(0%) / Blurriness(24%)の 3 行のみ。Text / Font / Size / Rotation / Position / Scale / Opacity / Anchor Point には付かない
  - aid `Sliders`、pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

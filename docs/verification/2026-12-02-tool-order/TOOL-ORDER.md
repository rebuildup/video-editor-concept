# Tool Order 検証

対象 SHA: `c720f94`(`feat: reorder tool group to pro tool palette order`)

## 変更

- toolbar の toolgroup を pro tool の tool palette 順に再構成: Selection / Hand / Zoom / Rotation / Camera / Anchor Point / Mask / Pen / Type / Shape
- 不足していた Rotation(`i-rot` 既存)/ Camera(`i-camera` 既存)/ Anchor Point(新規 `i-anchor`)/ Mask(`i-mask` 既存)を追加
- 各 tool button に tool 名の `title` を付け、tooltip で名前を確認できるようにした
- `?tools=0` の hidden-tools triangle cue は既存挙動を維持

## 証跡

- [app-tools.webp](app-tools.webp): composite stage の toolbar。toolgroup が 10 tool の pro 順

## 検証

- Playwright DOM 実測(`.tmp/check-tools.mts`):
  - 既定: toolgroup の icon/title 順が `i-select/Selection, i-hand/Hand, i-zoom/Zoom, i-rot/Rotation, i-camera/Camera, i-anchor/Anchor Point, i-mask/Mask, i-pen/Pen, i-type/Type, i-shape/Shape` と一致、active は 1 つ(Hand)、全 button に `has-tools`
  - `?tools=0`: `has-tools` 非表示、tool 数は 10 のまま
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

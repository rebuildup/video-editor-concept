# Menubar Animation 検証

対象 SHA: `74cf4b6`(`feat: add Animation menu to menubar`)

## 変更

- menubar に `Animation` を `Effect` と `View` の間へ追加し、pro tool baseline の menu 順(File / Edit / Composition / Layer / Effect / Animation / View / Window / Help)に揃えた
- 見た目・挙動は既存 `.mi` に従う。dropdown は対象外

## 証跡

- [app-menubar.webp](app-menubar.webp): composite stage の menubar。`… Effect / Animation / View …` の順

## 検証

- Playwright DOM 実測(`.tmp/check-menubar.mts`):
  - 全 stage(composite / animate / finish / review)で `.mi` の並びが `STRATA, File, Edit, Composition, Layer, Effect, Animation, View, Window, Help` と一致
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

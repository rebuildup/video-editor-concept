# Comp Tabs 検証

対象 SHA: `2af49fd`(`feat: add comp tab strip controls`)

## 変更

- comp tab strip を pro tool の panel tab 構成に合わせた: 各 tab に close ×、`Lower_Third` に dirty dot を維持、右端に spacer + lock glyph + panel-menu(≡)button を追加
- `?ctab=Title_Sequence|Lower_Third|Social_Cut` で active tab を切替。tab click で URL と active を一致させ、既定 `Title_Sequence` では param を消す
- `mockups/icons.svg` に `i-menu`(hamburger)を追加
- status bar aid に非既定 tab で `Comp <name>` を追加

## 証跡

- [app-tabs-default.webp](app-tabs-default.webp): 既定。`Title_Sequence` active、close × / lock / panel menu 表示
- [app-tabs-lower.webp](app-tabs-lower.webp): `?ctab=Lower_Third`。`Lower_Third` active + dirty dot、aid `Comp Lower_Third`

## 検証

- Playwright DOM 実測(`.tmp/check-ctabs.mts`):
  - 既定: 3 tab、`Title_Sequence` active、全 tab に close ×、`Lower_Third` dirty、lock / panel menu / spacer あり、aid なし
  - `?ctab=Lower_Third` / `?ctab=Social_Cut`: 対応 tab active、aid `Comp Lower_Third`
  - `?ctab=bogus`: 既定 `Title_Sequence` に fallback
  - tab click: `?ctab=Social_Cut` へ遷移し active が一致。close × click では tab を切り替えない
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

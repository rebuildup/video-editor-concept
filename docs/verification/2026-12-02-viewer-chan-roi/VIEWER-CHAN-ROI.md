# Viewer Channel / ROI 検証

対象 SHA: `2e4d490`(`feat: add viewer channel shading and ROI overlay`)

## 変更

- `?vchan=r|g|b|a` で comp art の svg に SVG `feColorMatrix` filter を掛け、該当 channel だけを grayscale で残す。overlay(guides / vsel / roi)は filter 対象外
- `?vroi=1` で authoring viewer の frame 内に ROI 矩形(中央 70%)と `ROI` tag を表示する。review / output preview には出さない
- toolbar に `Channel`(r→g→b→a→off cycle)と `ROI` control を追加し、status bar aid に `Channel R/G/B/A` / `ROI` を追加する

## 証跡

- [app-viewer-default.webp](app-viewer-default.webp): 既定。channel 分離なし、ROI なし
- [app-viewer-chan-r.webp](app-viewer-chan-r.webp): `?vchan=r`。comp art が red channel の grayscale 表示になる
- [app-viewer-chan-a.webp](app-viewer-chan-a.webp): `?vchan=a`。alpha channel の grayscale 表示
- [app-viewer-roi.webp](app-viewer-roi.webp): `?vroi=1`。frame 内に ROI 矩形と tag

## 検証

- Playwright DOM 実測(`?stage=composite`):
  - 既定: `.viewer` class `viewer`、art filter `none`、roi なし、aid なし
  - `?vchan=r/g/b/a`: `.viewer chan-X`、`.frame > svg` の computed filter が `url("#vchan-X")`、Channel button label `Chan X`、aid `Channel X`
  - `?vroi=1`: `.roi` 表示・text `ROI`、ROI button `active/aria-pressed=true`、aid `ROI`
  - `?stage=review&vroi=1&vchan=r`: `.viewer review chan-r`、art filter 適用、roi は非存在(authoring のみ)、両 button active、aid `Channel R` / `ROI`
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

# Viewer Layout 検証

対象 SHA: `5d5172d`(`feat: add viewer view-layout states`)

## 変更

- `?vlayout=2|4` で authoring / review viewer の `.viewer-scroll` を 1x2 / 2x2 の grid にし、各 view に comp art と view label(`Active Camera` / `Custom View N`)を表示する
- toolbar に `Layout` control(`data-vlayout`, `i-views`)を追加し、status bar aid に `2 Views` / `4 Views` を追加する
- 既定は 1 view。overlays(guides / ROI / vsel / `data-ctx`)は primary view のみに出す

## 証跡

- [app-viewer-default.webp](app-viewer-default.webp): 既定。1 view、label なし
- [app-viewer-2views.webp](app-viewer-2views.webp): `?vlayout=2`。1x2 grid、toolbar `2 Views` active、aid `2 Views`
- [app-viewer-4views.webp](app-viewer-4views.webp): `?vlayout=4`。2x2 grid、各 view に label、toolbar `4 Views` active、aid `4 Views`

## 検証

- Playwright DOM 実測(`.tmp/check-vlayout.mts`):
  - 既定: frame 1、`.viewer-scroll` に `multi` なし、`.vtag` なし、Layout button `active=false` / label `Layout`、aid なし
  - `?vlayout=2`: frame 2、class `viewer-scroll multi v2`、tags `Active Camera` / `Custom View 1`、`.vsel` 1・`data-ctx` 1(primary のみ)、button `2 Views` active、aid `2 Views`
  - `?vlayout=4`: frame 4、class `multi v4`、tags 4 件、overlays primary のみ、button `4 Views` active、aid `4 Views`
  - `?stage=review&vlayout=4`: frame 4(review preview でも layout を共有)、`.vsel` 0
  - toolbar click cycle: `1 -> 2 -> 4 -> 1` で URL param と frame 数が一致
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

# Viewer Snapshot 検証

対象 SHA: `f8f8811`(`feat: add viewer camera snapshot state`)

## 変更

- `?vsnap=1` で authoring viewer の右上に `SNAPSHOT` badge を表示する
- toolbar に `Snapshot` control(`data-vsnap`, `i-camera`)を追加し、status bar aid に `Snapshot` を追加する
- 既定は off。review / output preview では badge を出さない(authoring 専用)

## 証跡

- [app-viewer-default.webp](app-viewer-default.webp): 既定。badge なし
- [app-viewer-snapshot.webp](app-viewer-snapshot.webp): `?vsnap=1`。viewer 右上に `SNAPSHOT` badge、toolbar Snapshot が active、aid `Snapshot`

## 検証

- Playwright DOM 実測:
  - 既定: `.vsnap` 非存在、Snapshot button `active=false` / `aria-pressed=false`、aid なし
  - `?vsnap=1`: `.vsnap` text `SNAPSHOT` display `block`、button `active=true` / `aria-pressed=true`、aid `Snapshot`
  - `?stage=review&vsnap=1`: `.vsnap` 非存在(review は authoring 専用のため)、button / aid は param に追従
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

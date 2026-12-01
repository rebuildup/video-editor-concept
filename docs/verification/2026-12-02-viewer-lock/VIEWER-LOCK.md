# Viewer Lock 検証

対象 SHA: `df94286`(`feat: add viewer lock control`)

## 変更

- `?vlock=1` で authoring viewer に `locked` class を付与し、`.vsel` の直接編集 handle(move / scale / rotate)を非表示にする
- toolbar に `Lock` control(`data-vlock`, `i-lock`)を追加し、status bar aid に `Viewer Lock` を追加する
- 既定は off。`?vlock=1` / Lock control click で `vlock=1` を URL state に反映する
- review / output preview には vsel が存在しないため影響しない

## 証跡

- [app-viewer-default.webp](app-viewer-default.webp): 既定。選択 layer の vsel が表示される
- [app-viewer-locked.webp](app-viewer-locked.webp): `?vlock=1`。vsel が非表示になり、toolbar Lock が active、status bar に `Viewer Lock` aid が出る

## 検証

- Playwright DOM 実測:
  - 既定: `.viewer` class `viewer`、`#vsel` display `block`、Lock button `active=false` / `aria-pressed=false`、aid なし
  - `?vlock=1`: `.viewer` class `viewer locked`、`#vsel` display `none`、Lock button `active=true` / `aria-pressed=true`、aid `Viewer Lock`
  - `?stage=review&vlock=1`: `.viewer review locked`、`#vsel` 非存在、Lock button active、aid `Viewer Lock`
  - Lock control click で URL に `vlock=1` が付く
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

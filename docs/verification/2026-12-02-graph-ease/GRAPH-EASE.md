# Graph Easy Ease command

対象 SHA: `40f41dd30fbab8ae691cafa0c3660c3a97e86d2a`

## 変更

- `mockups/icons.svg` に `i-ease` を追加した。
- graph plot 右上の navigation に Easy Ease button を追加し、`graphInterp() === 'ease'` で active / `aria-pressed` を同期する。
- click で `?interp=ease` / 解除を往復する。解除時は property 既定の補間に戻る。
- status bar の aid に `Ease Ease` を追加した。

## 証跡

- [app-animate-graph-default.webp](app-animate-graph-default.webp) — 既定(bezier)では Easy Ease 非 active
- [app-animate-graph-ease.webp](app-animate-graph-ease.webp) — `?stage=animate&interp=ease` で Ease Ease active

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - 既定は `[data-gease]` 非 active / `aria-pressed=false`、aid `Ease Ease` なし
  - `?interp=ease` で `[data-gease]` active / `aria-pressed=true`、aid `Ease Ease`
  - Easy Ease button の click で `?interp=ease` を付与、pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 複数 keyframe への一括 Easy Ease
- spatial interpolation / roving keyframes
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

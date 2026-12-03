# Graph Options Menu 検証

対象 SHA: `802e3cc`(`feat: group graph display toggles into options menu`)

## 変更

- graph nav の `Show Layer In/Out Points` / `Show Reference Graph` / `Show Audio Waveforms` の icon button を `Graph Options` dropdown に集約した
- menu item は check 付きで現在の on/off を示し、click で既存の `?ginout=` / `?gref=` / `?gwave=` を toggle する
- menu は `Options` button click で開閉し、外側 click で閉じる。option が 1 つでも on のとき button を active 表示にする
- status bar aid(`In/Out` / `Reference` / `Waveform`)は維持

## 証跡

- [app-graph-default.webp](app-graph-default.webp): 既定。Options button は非 active
- [app-graph-open.webp](app-graph-open.webp): Options menu を開いた状態。3 item に check slot
- [app-graph-active.webp](app-graph-active.webp): `?gref=1&gwave=1`。Options button が active、Reference curve と Waveform が表示

## 検証

- Playwright DOM 実測(`?stage=animate`):
  - 既定: `.gopts-menu` display `none`、Options `active=false` / `aria-pressed=false`、3 item すべて check なし、旧 `[data-ginout]` / `[data-gref]` / `[data-gwave]` button は非存在
  - `?gref=1&gwave=1`: Options `active=true` / `aria-pressed=true`、gref / gwave item に check、aid `Reference` / `Waveform`
  - `?ginout=1`: ginout item に check、aid `In/Out`
  - Options click で `.g-menu.open` + menu display `block`、外側 click で close
  - `[data-gopt="gref"]` click で URL に `gref=1` が付き、再読込後に check と aid `Reference` が出る
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

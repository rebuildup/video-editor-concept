# Project panel columns

対象 SHA: `c3d6fa717301e6cbe6eec0f1603886b2bb35a84e`

## 変更

- `mockups/app.html` の project panel に column header(`Name / Type / Size / Duration`)を追加した。
- footage / audio / comp の item row を同じ列構造(label / thumb / name / type / size / duration)へ揃えた。
- comp item は `Comps` folder 配下の item row とし、folder header と item row の indent を揃えた。
- `mockups/css/ui.css` に `.pcols` / `.ftype` / `.fsize` と `.footage .fdur` の列幅を追加した。

## 証跡

- [app-composite-project-columns.webp](app-composite-project-columns.webp) — 既定(`?pitem=hero_001.mov`)の column header と item 列
- [app-composite-project-columns-comp.webp](app-composite-project-columns-comp.webp) — `?pitem=Title_Sequence` で comp item が選択された状態

## 検証(同 SHA で実施)

- Playwright DOM 実測 — PASS
  - `.pcols` の header は `Name / Type / Size / Duration`
  - 全 item row の `.ftype / .fsize / .fdur` が同じ x(`81 / 141 / 209`)に揃う
  - `?pitem=Title_Sequence` で comp row が `selected` になり、preview / aid は従来どおり
  - pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- column の sort / resize / drag
- In/Out/Duration/Stretch 列
- 複数選択・rename・delete
- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち

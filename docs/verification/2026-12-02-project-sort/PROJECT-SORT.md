# Project Sort 検証

対象 SHA: `700392c`(`feat: add project panel column sort`)

## 変更

- project panel の `.pcols` header を列ごとの sort control(`data-psort`)に変更。`pointer-events:none` を外し、active 列に `↑` / `↓` indicator を出す
- `?psort=name|type|size|duration` と `?pdir=asc|desc` を追加。folder group(Footage / Audio / Comps)内だけを並べ替え、group 自体の順と folder 順の既定は維持する
- size / duration は表記を数値に畳んで比較する(`1.8 GB` → MB 換算、`h:mm:ss:ff` / `h:mm:ss` / `mm:ss` を許容)
- header click で `asc → desc → off` を cycle。status bar aid に `Sort <Col> Asc|Desc` を追加

## 証跡

- [app-project-default.webp](app-project-default.webp): 既定。folder 順、sort indicator なし
- [app-project-sort-size.webp](app-project-sort-size.webp): `?psort=size&pdir=desc`。Size 列 active + `↓`、Footage が 4.2 GB → 1.8 GB → 620 MB 順
- [app-project-sort-name.webp](app-project-sort-name.webp): `?psort=name&pdir=asc`。Name 列 active + `↑`、各 group 内が name 順

## 検証

- Playwright DOM 実測(`.tmp/check-psort.mts`):
  - 既定: Footage 順 `hero_001 / interview_a / broll_042`、active 列なし、aid なし
  - `?psort=size&pdir=desc`: `interview_a / hero_001 / broll_042`、header `size` + `↓`、aid `Sort Size Desc`
  - `?psort=name&pdir=asc`: Footage `broll_042 / hero_001 / interview_a`、Comps `Lower_Third / Social_Cut / Title_Sequence`
  - `?psort=duration&pdir=desc`: `interview_a(18:42) / hero_001(2:14) / broll_042(0:58)`
  - `?psort=type&pdir=asc`: `broll_042(ProRes) / hero_001 / interview_a(QuickTime)`
  - header click cycle: 別列 click → `psort=size&pdir=asc`、同列 click → `desc`、もう一度 → param 削除 + 既定順復帰
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

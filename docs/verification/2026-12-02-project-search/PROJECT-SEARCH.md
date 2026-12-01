# 検証: project panel search (`?q=`)

- Issue: #305
- 対象 SHA: (PR merge 後に release-0-1-0 HEAD)
- 実施日: 2026-12-02

## 変更

project panel header の search input が placeholder のみで機能していなかったため、
`?q=<text>` で project item を名前の部分一致(大小無視)で絞り込むようにした。

- 残った item がある folder group のみ表示。0 件の時は `No items match "<q>"` 行を表示
- footer の item 数は filter 後の件数に連動
- search input は現在値を表示し、change で `?q=` を更新(URL が状態の正本)
- statusbar aid に `Search <q>` を追加

## 検証

Playwright DOM 実測(`.tmp/check-psearch.mts`):

- 既定: 7 items / 3 groups / footer `7 items`
- `?q=hero`: `hero_001.mov` のみ、Footage group のみ、footer `1 items`、input value `hero`、aid `Search hero`
- `?q=MOV`: 大小無視で footage 3 件
- `?q=zzz`: 0 件 + no-match 行、footer `0 items`
- input change → `?q=interview` へ nav、一覧が `interview_a.mov` のみになる
- pageerror: 0

`bun scripts/quality/geometry-check.mts`: PASS
`mise run check`: PASS

## 証跡

- `search-hero.webp` — `?q=hero` の project panel(絞り込み状態)

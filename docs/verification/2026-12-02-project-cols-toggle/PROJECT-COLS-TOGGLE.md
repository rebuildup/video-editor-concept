# Project Cols Toggle 検証

対象 SHA: `584ce13`(`feat: add project panel column visibility`)

## 変更

- `?pcols=name,type,size,duration` の部分集合で project panel の列を表示切替。既定と不正値は全列を維持する
- header(`.pcols .pcol`)と行の cell(`.ftype` / `.fsize` / `.fdur`)を同じ `PCOLSET` で揃えて出し分ける
- status bar aid に `Cols <Name/Type/Size/Duration の表示分>` を追加

## 証跡

- [app-pcols-default.webp](app-pcols-default.webp): 既定。全 4 列
- [app-pcols-namesize.webp](app-pcols-namesize.webp): `?pcols=name,size`。Type / Duration 列が消え、aid `Cols Name/Size`

## 検証

- Playwright DOM 実測(`.tmp/check-pcols.mts`):
  - 既定: header `[name,type,size,duration]`、行 cell 4 種、aid なし
  - `?pcols=name`: header `[name]`、cell `[fname]`、aid `Cols Name`
  - `?pcols=name,size`: header `[name,size]`、cell `[fname,fsize]`、aid `Cols Name/Size`
  - `?pcols=name,size&psort=size&pdir=desc`: 表示中の size 列で sort が効き先頭が `interview_a.mov`
  - `?pcols=bogus`: 全列に fallback
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

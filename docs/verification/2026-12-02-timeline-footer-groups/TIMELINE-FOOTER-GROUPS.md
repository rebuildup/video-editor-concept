# Timeline Footer Groups 検証

対象 SHA: `0768d5b`(`feat: add timeline transfer and IODS columns`)

## 変更

- `?tlxfer=0` / `?tliod=0` を追加し、timeline footer の `Switches` の隣に `Transfer` / `IODS` control を置く
- layer head に Transfer Controls 列(Position / Scale / Rotation / Opacity の opcol)と IODS 列(In / Out / Duration / Stretch)を追加する
- `?tlops=0` で switch 系 ops を隠したときも Transfer / IODS は残り、head は Transfer Controls 系だけに絞られる
- 両方 off のとき head は既定幅に戻る。graph mode では head 列を持たないため影響しない
- status bar aid に `Transfer Off` / `IODS Off` を追加する
- IODS の時刻は timecode 時は秒小数(`0.6`)、frames / count / feet では `axisLabel` に追従する

## 証跡

- [app-timeline-default.webp](app-timeline-default.webp): 既定。head に ops + Transfer + IODS、footer に 3 つの toggle
- [app-timeline-xfer-off.webp](app-timeline-xfer-off.webp): `?tlxfer=0`。Transfer 列のみ非表示、aid `Transfer Off`
- [app-timeline-iods-off.webp](app-timeline-iods-off.webp): `?tliod=0`。IODS 列のみ非表示、aid `IODS Off`
- [app-timeline-both-off.webp](app-timeline-both-off.webp): 両方 off。head が既定幅に戻る

## 検証

- Playwright DOM 実測:
  - 既定: `tl tl-wide`、head 幅 343px、`.xops` 4 icon 表示、`.iods` 値 `0.0/4.0/4.0/100`、footer 3 button すべて `aria-pressed=true`、aid なし
  - `?tlxfer=0`: `tl-no-xfer`、`.xops` 非表示、Transfer `aria-pressed=false`、aid `Transfer Off`
  - `?tliod=0`: `tl-no-iods`、`.iods` 非表示、IODS `aria-pressed=false`、aid `IODS Off`
  - 両方 off: `tl-no-xfer tl-no-iods`(wide なし)、head 幅 235px、両 aid 表示
  - `?tlops=0`: `.ops` 非表示、`.xops` / `.iods` は表示のまま
  - `?stage=animate`: graph mode で head 列なし・wide なし、footer toggle は有効
  - pageerror 0
- `bun scripts/quality/geometry-check.mts`: PASS
- `mise run check`: PASS

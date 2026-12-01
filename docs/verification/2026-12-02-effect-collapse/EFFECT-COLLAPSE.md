# 検証: Effect Controls section の折りたたみ (`?ec=`)

- Issue: #307
- 対象 SHA: (PR merge 後に release-0-1-0 HEAD)
- 実施日: 2026-12-02

## 変更

Effect Controls panel の Source Text / Transform / Masks section が twirl 常時 open で
collapse できなかったため、pro tool の property group 展開に相当する操作を追加した。

- `?ec=st,tr,mk` で閉じた section をカンマ区切り指定(既定は全開)
- s-head click で toggle し URL に畳み込む。閉じた section は body を描画しない
- twirl の open class・cursor pointer(`.s-head[data-ec]`)を開閉状態に連動
- statusbar aid に `EC <n> Closed` を追加

## 検証

Playwright DOM 実測(`.tmp/check-ecollapse.mts`):

- 既定: 3 section 全て open・twirl open・aid なし
- `?ec=tr,mk`: Source Text のみ open、aid `EC 2 Closed`
- s-head click: `?ec=tr,mk,st` へ nav → Source Text が閉じる。再 click で `?ec=tr,mk` に戻る
- `?ec=foo` などの不正値は全開のまま
- pageerror: 0

`bun scripts/quality/geometry-check.mts`: PASS
`mise run check`: PASS

## 証跡

- `ecollapsed.webp` — `?ec=tr,mk` の Effect Controls(Transform / Masks 折りたたみ)

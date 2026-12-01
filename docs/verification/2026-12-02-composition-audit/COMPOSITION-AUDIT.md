# Composition audit — precision app(geometry-based)

対象: `mockups/app.html`(variant=precision 既定)、viewport 1600×900、stage = composite / animate / finish / review
方法: Playwright DOM geometry(bounding box / computed style)による構造監査。pixel 単位の色・質感・知覚的バランスは本環境では画像を直接判読できないため **未検証** として記録し、外部 visual-review / 人間レビューへ委ねる。

意図の確認先: `docs/concept/vision.md`(計器としての静けさ・密度は構造で整理)、`docs/concept/design-system.md`(高さは役割で決める・4 値は入れ替えない)。

## 観察した構造

- chrome: menubar 28 / toolbar 40 / dock 810 / statusbar 22 で全 stage 共通
- composite / animate / review: left panel 280 · center 998 · right panel 320、下に timeline 全幅
- finish: timeline なしで 3 panel が全高 810。panel 幅は center 1018 / right 300 に再配分
- viewer frame は 16:9 を維持し、letterbox の四隅・辺に `.res` / `.tc` / `.mag` overlay が収まる

## findings

1. **dock 上端の header 高さ差(32 vs 28)は意図的契約** — panel-head(32px)と tabstrip(28px)は design-system.md「高さは役割で決める。4 値は入れ替えない」で別役割として確定済み。body の開始位置が 4px ずれるが、契約上の意図的差異として扱い、修正対象にしない
2. **stage ごとの panel 幅再配分** — finish/review で right 320→300・center 998→1018。内容量に応じた workspace 的な再配置で、pro tool の workspace 切替に相当。note として記録
3. **左右 flank の非対称(280 vs 320)** — Project と Effect Controls/Render Queue の内容差に由来。note
4. **project panel の header idiom が panel-head、center/right が tabstrip** — singleton panel(title+search)と tab を持つ panel の区別として読める。design-system の tab-unique 契約とも整合。note

## 評価できた点

- alignment: panel 頭・body・footer が共有 token の高さ・padding に乗り、座標系の乱れは計測上検出されなかった
- spacing rhythm: project 行 24px・prop 行 20px・s-head 32px など役割別の固定高が一貫
- media: comp art は viewBox 固定 + `xMidYMid slice` で frame 比率に追従、letterbox を overlay が有効利用
- hierarchy: 強調色は selection / playhead / keyed 値に限定され、vision の「機能的な状態にだけ使う」に一致

## 未検証

- pixel レベルの色・コントラスト・質感の知覚評価(本環境で画像判読不可)
- mobile / 狭 viewport(モックは固定 desktop 構成。狭幅時の挙動は未定義)
- motion / keyboard / screen reader

# r19 verification — release-0-1-0 @ 7d97c8b

対象 SHA: `7d97c8b`(PR #123 merge 後の release HEAD)
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP)。最新統合候補からの再現可能な撮影。

## r18 からの差分

- **PR #122(#120)**: propValueAt の sel/interp 上書きを graph 対象のみに限定(別 property の値混入を解消)。comp art が評価済み transform を反映。speed handle clamp、panel-body 下端 padding
- **PR #123(#121)**: r18 codex レビュー指摘の catalog/index 修正 — scopes collapse、graph 標本の marker/curve/readout 整合、補間形標本の curve、4s tick clip、標本幅、i-shy glyph、button Active、bar-label 下地、appframe 高さ、index lede/verification/nav

## 外部レビュー(codex、r18 画像 17 枚)

実施済み。判定はほぼ全件「issue」付きで、各指摘を DOM 実測で検証した。

### 修正した指摘

- prop=position ページで Scale が 110% を表示する混入 → propValueAt を対象限定に修正、全 prop ページで 109% 一致を実測
- graph の値(126%/109%)が viewer の絵に反映されない → comp-art.js に xf(transform)を追加し propValueAt の評価値を適用
- EC 最終行が splitter をまたぐ → panel-body に下端 padding(残りは scroll端の半見え行で、scroll cue として正常)
- speed graph の接線が基線を越える → handle 端を plot 内に clamp
- scopes 標本が空 → panel-body の column flex + 絶対配置 SVG の collapse を修正、107×118 で描画を実測
- graph 標本の marker が curve から外れ readout 不整合 → 実 SCALE_PTS 値に一致する curve/marker/readout(114%)に描き直し
- 補間形標本に curve がない → bezier/linear/hold の curve を追加、Ease Ease 選択肢も追加
- 末尾時刻ラベル 4s の clip → app/catalog 両方で右揃えに修正
- panel/tabstrip・preview・info 標本の右端切れ → span-all 化・幅修正、specimen overflow 0 を実測
- i-shy/i-time が識別不能 → i-shy を toggle glyph に変更
- button Active のコントラスト → accent-soft + accent 文字に修正
- waveform が bar-label を横断 → bar-label に panel 色の下地を追加
- appframe に timeline が写らない → 標本高を 780px に拡大
- index: Refresh 29.97fps の誤記・lede のドキュメンタリー特化残存・review rounds 停滞・nav link の affordance → 全て修正

### 棄却・据え置きとした指摘

- review stage の timeline が編集 affordance を持つ → AE の review 運用と同等(確認は同じ画面で行う)と判断
- Info の「13 layers」に対し可視 header が 4 行 → scrollable panel の正常な状態
- cat-workspace の comp が小さい → 標本高拡大で緩和。抜本的には appframe の scale 表現の問題で、コンセプトの範囲では許容

## 画像一覧

17 枚: app 4 ステージ、ctx menu×2、graph×3、index、system viewport/full、cat 5 セクション。

## 検証(同 SHA で実施)

- `bun scripts/quality/geometry-check.mts` — PASS(27 head/track row pairs)
- `mise run check` — PASS
- Playwright DOM 実測 — specimen overflow 0、scopes SVG 描画、index chevron 5、pageerror 0

## 未実施の検証(明記)

- **r19 画像自体の独立外部レビューは未実施**(codex が r18 をレビュー済み。r19 差分は指摘修正が主で、修正の再レビューは未実施)
- 人間受入は未実施
- `release-0-1-0` → `main` の merge・正式リリースは明示承認待ち

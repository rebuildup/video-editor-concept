# unified-production recheck2 — 独立再評価と Major 是正の記録

対象: `release-0-4-0` @ PR #487 merge (`088e1a0`) 時点の `mockups/unified-production.html`。
証跡: `docs/verification/2026-12-12-unified-production-recheck2/`(envEval 25 steps 相当の baseline 6 + interact 24、manifest、JS error 0)。
評価主体: agy cold review(rendered PNG + 正本のみ、実装コンテキスト非開示)。生出力は `reviews/agy-review-*.json`。

## 判定

| scene | verdict | Major |
|---|---|---|
| edit | pass_with_findings | F1 4K 可読性 / F2 FHD ラベル衝突 / F4 trim フィードバック / F6 curve key readout・選択強調 |
| mix | **fail** | F1 4K density / F2 device panel が数値行のみ / F3 automation range 超過・fader↔automation / F4 routing graph / F5 arrival 時刻の証跡不整合 |
| vars | 未評価 | agy quota 枯渇(Claude/GPT 5h・Gemini 5h とも 0%)により review 未取得。recheck3 で新規証跡に対して実施する |

## F5(mix)の切り分け

arrival 時刻 0:00:18:06 と baseline の `sel rig` 差異はコード不具合ではなく証跡生成順の結果と判断した。共有 clock は edit 側の play 操作で進んだ値をそのまま mix へ引き継ぐのが契約であり、baseline は fresh load(初期選択=rig layer)、arrival は S1 操作後の状態を映す。時刻表記の不統一(ruler の 0:10 刻み vs timecode)は minor として残置。recheck3 のプロンプトから具体的時刻の期待値を外し、「handoff 時の共有時刻をそのまま表示すること」を評価条件に修正した。

## 是正(#488 → PR #489 merge `bdd72ac`、PR #491 merge `716f80d`)

- **4K density(edit/mix/vars)**: type token では拾えない hardcoded px 指定の chrome を `@media (min-width:2560px)` で個別に引き上げ。inspector を 540px へ拡幅。
- **FHD ラベル衝突**: `.vbox .tag` を `--tl` で 3 レーンに stagger、`.vmatte .lbl` を matte 内側下端へ移動。keyframe strip の `.kl` を回転する `.kdiamond` の子要素から sibling `.kkey` へ分離(45° 回転描画を解消)、up/down alternation を廃止し時間表記のみに。
- **clip 名 truncate**: `.nm` を `flex:1 1 auto`、nest clip の thumb を固定 30px に縮小。
- **trim**: clip 端に `.trimh` head/tail ハンドルを追加。`S.spans[clipId]` に書き、`clipSpan()` 経由で全投影(clip 位置・compLocalInfo・seqArt・overview・inspector・mix filmstrip)へ伝播。ドラッグ中は in/out・head/tail frame の readout を追従表示。S1-05b で span 34,46→34,44.55 を manifest が記録。
- **curve key**: `.ckdot.sel` を 14px+ring に強調、選択 key の近傍に `.cknear`(k番号・時刻・値)を常時表示、drag 中は `.ckread` と併せて live 更新。
- **mix device panel**: Compressor に transfer curve(thr/ratio を devEdits 反映)+ playhead の A1 track level から計算する GR meter を追加。EQ と同じ plot contract。
- **automation**: drag の Y 写像を plot band [6,50] に clamp(従来 fy=0/1 で lane 宣言 range を超過し +13.1dB が書けた)。dragged key の値を `.aunear` で key 直下に pin。`.alv` の Δ 表記は維持。
- **fader↔automation**: write/touch/trim/latch モードの strip で `.amode.wr` を accent 表示。device 選択を `DEV_CHAN` 経由で対応 channel strip の `.seldev` outline に投影。
- **routing graph**: wire に方向 arrow marker(serial=灰、send=accent)、`.rnode.sel` を 2px ring+glow に強調。

## 残存 minor(recheck2 由来、Major ではない)

- edit F3: Program viewer に「playhead outside this clip」の明示 badge がない
- edit F7: speed graph の y 軸 label/zero line が弱い(value mode には zero line あり)
- edit F8: play 状態の視覚強調が弱い
- edit F9: 空 lane・Music 全尺 clip による timeline の疎さ
- edit F10: `lt-ext` id と `lower_text` 表示名の対応が hover のみ
- mix F6: V1/V2 placeholder strip の dead space、pan ラベルの重なり
- mix F7(note): FHD での interaction capture が無い(証跡側の今後の改善余地)

## 未検証事項

- agy recheck3(quota reset 後)による Major 0 の確認 — 本記録時点で未実施
- Bezier/tangent handle を伴う curve 補間は未実装(piecewise linear のまま)。F6 の readout/選択強調は実装済みだが、tangent 編集の実演は対象外として残る
- vars scene の recheck2 評価自体が未取得

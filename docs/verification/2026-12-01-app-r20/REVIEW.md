# r20 verification — release-0-1-0 @ 9f51a6f

対象 SHA: `9f51a6f`(PR #126 merge 後の release HEAD)
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP q100)。最新統合候補からの再現可能な撮影。

## r19 からの差分

- **PR #124**: r19 検証証跡(17 WebP + REVIEW.md @ 7d97c8b)
- **PR #126(#125)**: r19 画像への外部レビュー(codex)指摘の修正
  - viewer 選択枠が評価 transform に追従(scale/position と同じモデル)
  - solo 時に非対象層(背景・ロワーサード・slate)が作品から消える
  - graph の選択 keyframe に bezier 接線を描画
  - Source Text の表記を artwork と一致(`FIELD NOTES`)
  - Info → Composition の値 clip を `--prop-value-w` 88→100px で解消
  - Layer menu の Split Layer / Delete All Keyframes を有効化
  - catalog: graph readout を 109% に統一、timeline 標本の pval/kf を app モデルに整合、
    scopes に RGB/YCbCr ラベル、Audio twirl open、appframe waveform を実描画、
    ruler tick 等間隔化、`.specimen .app` の高さ修正で statusbar clip 解消、
    tabstrip 標本の overflow 解消、index lede を汎用定義に整合

## 検証(同 SHA で実施)

- `bun scripts/quality/geometry-check.mts` — PASS(27 head/track row pairs、prop value 列 x 一致)
- `mise run check` — PASS(vendored skills contract)
- Playwright DOM 実測 — pageerror 0、vsel box が評価 transform に追従、
  solo で bg/fg group opacity 0・lockup のみ表示、tangent line 2 本、
  position graph の value tick 全て plot 内、tabstrip overflow 0、
  specimen overflow 0、statusbar 表示、catalog waveform SVG 描画

## 棄却・据え置きとした指摘

- render queue 先頭行への `.li.selected` 付与 → `.li.selected` は canvas selection の
  semantics を持ち geometry 契約(statusbar の Selection 表記と一致必須)と衝突するため棄却。
  render queue の「現在 item」は status-dot の状態色で既に表現されている。
- speed graph 接線が gridline を横切る → 接線が gridline を跨ぐのは幾何学的に正常。
  基線(0%/s)・plot 外へのはみ出しは #120 で clamp 済み。

## 画像一覧

17 枚: app 4 ステージ、ctx menu×2、graph×3、index、system viewport/full、cat 5 セクション。

## 未実施の検証(明記)

- **r20 画像自体の独立外部レビューは未実施**(codex は r18 まで消化。r19/r20 差分は
  指摘修正が主で、修正後の再レビューは未実施)
- 人間受入は未実施
- `release-0-1-0` → `main` の merge・正式リリースは明示承認待ち

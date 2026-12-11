# 受入・証跡

[要求正本](spec.md) の BL-01〜03 を追跡する。局所の実寸計測と描画証跡を [docs/verification/2026-12-11-baseline-closure/](../../verification/2026-12-11-baseline-closure/manifest.json) に保持する。対象は採用 surface(`variant=current` / `canvas` / `dockwin`)。旧 variant は再現対象として変更しない。

| ID | 検証 | 結果 |
| --- | --- | --- |
| BL-01 | 同一 layer row の selected / unselected / soloed / solo-muted で head・内部 slot の x/y/w/h を before/after 計測。状態・track 網羅は `geometry-check.mts` の state-invariance pass が担う | 適用後 head は全状態で x=248・w=208 に一致(修正前 selected/soloed は x=252・w=199)。状態面は head 内側 inset の `::after` chip が担い、margin/width は状態で変えない。geometry-check は reselect / soloed / selected+dimmed / options-off / expanded / hover を 1600px・1280px の 2 viewport で index 対応計測し、head・track・`.lname` の x/w と head/track 行対応(y/h)を検査する。採用 variant(current/canvas/dockwin)全てが対象。証跡: `before/`・`after/` の `measurements-*.json` と `bl01-tl-*-*.png` |
| BL-02 | `.res` 浮遊バッジの撤去と metadata の到達経路の棚卸し | 採用 IA では `.res` を描画しない。解像度/fps/frame rate は Preview panel の常設行(Size を追加、Resolution/Frame Rate は既存)、時刻は `.tc`、statusbar の readout を保持。catalog の `.res` 標本も撤去。死んでいた `infoPanel` 定義を削除。証跡: `bl02-viewer-*.png` |
| BL-03 | `.pu` 外面と `.p-value` 内面の実寸 radius・padding・inset・高さの計測。数値契約は `geometry-check.mts` の radius-contract pass が担う | `.pu` は padding `--space-1`・radius `--radius-md`、内側 `.prop` の横 padding を除去し label 列位置を通常行と一致(label x=1304 で不変)。`pv-vec` の min-height を scalar と同じ 18px に統一(修正前 20px)。同心角は数値契約 `R_outer = R_inner + inset` で結び、`.pu`→`.p-value`(full: inset 6px / dense: inset 4px)と `.p-value`→`.pv-v`(inset 1px)の両段で calc 指定し、実測 inset との一致を full/dense で検査する(narrow は label 専有行の別配置契約)。証跡: `bl03-*.png`、`measurements-*.json` の pu box/radius/pad |

## 検証状況

- `mise run check`(check:skills): PASS
- `bun run check:geometry`: PASS — all structural contracts hold。BL-01/BL-03 の state/track coverage と radius-contract pass を含む
- negative fixture(再現可能な反例): `bun scripts/quality/geometry-check.mts --only composite --defect bl01-head-shift` は bl01-head-shift / bl01-label-shift 計 12 件で FAIL(1600px/1280px 両 viewport)、`--defect bl03-double-radius` は bl03-concentric 計 6 件で FAIL することを確認済み
- `scripts/quality/visual-review.sh`: **UNVERIFIED** — reviewer session(claude CLI)が login 期限切れで全件失敗。quality/profile.json の failure policy に従い未検証として記録し、合格扱いしない。実寸計測と DOM geometry は上記の通り取得済み。

## 残件

- visual-review は claude CLI の再認証後に `docs/verification/latest-shots/`(再 capture)へ実行して追補する。
- #451 Unified Production の設計・実装は本 ticket の完了条件に含めない(spec.md 参照)。

# STRATA modular foundation M06 — integration & acceptance 記録

Issue #425(親 #418)の統合・受入証跡。M01〜M05(#420〜#424)の ticket PR を `release-0-3-0` へ依存順に統合した状態で、FR/SC/FC ledger・freeze 原寸比較・公開面の整合を記録する。

## 対象 SHA の区別

| 区分 | 値 |
| --- | --- |
| 統合状態 | `release-0-3-0` @ `f10eaa6`(PR #430 の merge commit。M05 完了時点) |
| 撮影 source | branch `425` の作業 tree — `f10eaa6` + comp-art の SVG 長修正(下記「発見した欠陥」)。tree は本記録と同一 commit に含まれる |
| 前回 freeze | `b4fa295`(T08、docs/verification/2026-12-09-v030-t08/shots/) |
| v0.2.0 baseline | tag `v0.2.0` @ `20ce6eb`(変更なし・比較元として保持) |
| visualAcceptance | **PENDING** — 全ての所有者受入・freeze 宣言・release→main・GitHub Release/tag は未承認のまま |

## 統合した ticket

| milestone | issue | PR | 内容 |
| --- | --- | --- | --- |
| M01 | #420 | #426 | 現行構造 audit・最小契約修正 |
| M02 | #421 | #427 | ParamDef/Instance/Channel + NumberField/Row renderer(MF-01〜05) |
| M03 | #422 | #428 | FeatureModule/command registry・特殊 editor・challenge(MF-06/07/09) |
| M04 | #423 | #429 | PanelDescriptor/host・複数 instance・独立 theme(MF-08/10) |
| M05 | #424 | #430 | Inspector/Timeline/Graph/catalog の channel-id 移行と旧経路撤去(MF-02/11/12) |

## MF → proof 対応

| MF | proof | 結果 |
| --- | --- | --- |
| MF-01 schema/負例 | `foundation-contract.mts` MF-01.* | PASS(37/37 内) |
| MF-02 channel-id 評価 | 同 MF-02.*(同名別 id・curve-vs-static・single-eval・label-not-id) | PASS |
| MF-03 editor/commit | 同 MF-03.*(scalar/vec/scrub/dom commit・reject・clamp) | PASS |
| MF-04 row 整列 | 同 MF-04.*(anchor ≤1px・clip 0・3 幅) | PASS |
| MF-05 link/state | 同 MF-05.*(linked-commit・unlink・relink・state-axes) | PASS |
| MF-06 module 追加 | `modules-contract.mts` MF-06.*(camera/effect challenge) | PASS(21/21) |
| MF-07 editor fallback | 同 MF-07.*(angle-dial 登録・取消・fallback) | PASS |
| MF-08 panel/instance | `panels-contract.mts` MF-08.*(canvas/dock・複数 instance・交換/除去) | PASS(12/12) |
| MF-09 command 投影 | `modules-contract.mts` MF-09.*(menu/keyboard/context 一致) | PASS |
| MF-10 theme 差替 | `panels-contract.mts` MF-10.*(構造/操作不変) | PASS |
| MF-11 catalog 同一経路 | `system.html` CAT_SPEC/CAT_LAYERS が `STRATA_MODEL.build`+`STRATA_ROWS` 経由。旧 literal 経路は非 current variant の `else` に隔離。`GRAPH_PROPS`/`PARAM_KEY`/`propValueAt`/`EC_UNITS`/`EC_PAIRS`/`inspPropParts`/`TL_PROP_KEYS`/`pgVec` は現行経路から撤去済み(grep 0 件、履歴 comment のみ) | PASS |
| MF-12 負例・freeze | `geometry-negative.mts` 15/15、`geometry-check.mts` 全 variant/stage PASS、本 freeze 25 画面の原寸比較(下記) | PASS(証跡は本 dir) |

## MS 対応

- **MS-01** MF-01〜12 の証跡が上表のとおり対応し、FR/SC の要求は縮小していない(visual-control-redesign spec/acceptance は不変)。
- **MS-02** layer.camera / effect.directional-blur が module 登録+fixture のみで inspector/timeline/graph/catalog に出ることを MF-06/07 で実測。host・generic renderer 無変更。
- **MS-03** MF-04 の anchor/clip 契約は registry renderer 単一経路で担保。桁・単位・link・keyed の組合せは contract fixture と catalog specimen で網羅。
- **MS-04** MF-08/10 で panel 再配置・複数 instance・独立 theme を実測。一機能の除去/失敗が他へ伝播しないことを panels-contract で確認。
- **MS-05** M05 で全 consumer を channel-id へ移行し旧経路を撤去。全画面 freeze の原寸比較が本記録。造形刷新と所有者受入は別証明として PENDING を維持。

## FR/SC ledger(visual-control-redesign 要求の保持確認)

基盤移行は実装経路の置換であり、FR-01〜12 の視覚・情報契約を変更しない。前回 freeze(b4fa295)の FR/SC 判定をそのまま引き継ぎ、今回の原寸比較で退行がないことを確認した。

| 要求 | 状態 | 今回の確認 |
| --- | --- | --- |
| FR-01〜12 | 前回判定を維持(M/V/S/O 区分どおり、FR-01/FR-09 は所有者未受入) | freeze 原寸比較で新規の視覚退行なし(下記 diff 分類)。機械検出可能な整列・clip・選択面契約は geometry-check 全 variant PASS |
| SC-01 | FR 追跡・客観欠陥ゼロの機械側は維持 | 全 gate PASS |
| SC-02 | theme/control family の全 current surface 適用 | variant=current 全 stage + catalog で PASS |
| SC-03 | 整列崩れ/見切れゼロ + 負例拒否 | geometry-check + 15/15 負例 PASS |
| SC-04 | 情報削減後の経路維持 | 変更なし(経路は前回確認どおり) |
| SC-05 | 全画面実画像の所有者受入 | **PENDING** — 本 25 画像も所有者レビュー待ち |
| FC-01〜13 | Deferred / design pending を維持 | `docs/verification/2026-12-09-v030-t07/FC-LEDGER.md` が引き続き正本。基盤の採用構造(panel registry・channel id・row renderer)は FC の意味モデルを狭めないことを M03/M04 challenge で確認済み |

## Freeze 原寸比較(前回 freeze b4fa295 shots/ との 1:1 対応)

撮影: `scripts/mockups/t08-fullscreen.mts` 同一 case 集合 25 面、lossless WebP、deviceScaleFactor 1。サーバは Bun 製静的サーバ(python http.server が接続 reset で散発的に白画面を返したため。証跡の再現性のため最終撮影は Bun server を使用)。

| 分類 | 対象 | 判定 |
| --- | --- | --- |
| 画素一致 | `index` / `system` / `catalog-1600` | 差分 0 |
| 意図した差分(検査済み) | 全 app 系の inspector prop 行(y≈46,181-187 帯、≤86px): registry renderer(STRATA_ROWS)の markup 差。semantic slot・anchor・clip は MF-04/geometry-check で同一契約を実測 | 許容 |
| 意図した差分 | `animate-1600`/`app-animate` graph channel 一覧(約 8.4k px): channel registry の列挙順・現在値を channel-id で供給。値は MF-02.single-eval で DOM/評価一致を実測済み | 許容 |
| 意図した差分 | `system-full`(約 84k px、y≈1808 帯以降): catalog specimen が STRATA_ROWS 経由に変更(MF-11)。全高 8245px は前回と一致 | 許容 |
| 欠陥修正による差分 | interior scene(s interview)の窓十字線: comp-art の string 結合 bug で invalid SVG となり未描画だった線が正しく出る(下記) | 修正として記録 |
| 撮影 noise | 上記以外の散在 ≤数 px | 許容 |

全 25 面で未説明の全面差・レイアウト崩壊はなし。white-frame(全面 background)は python http.server の `ERR_CONNECTION_RESET` による script 読込失敗で、Bun server での再撮影および同一 URL の反復撮影で再現しないことを確認済み(コード起因ではない)。

## 発見した欠陥と修正

- `mockups/comp-art.js` interior scene: `X()` が `toFixed(1)` の文字列を返すのに `winX + winW / 2`・`winX + winW` が算術に使われ、`"6.0" + "20.0"` → `"6.020.0"` の invalid SVG 長となり console error + 十字線未描画。`parseFloat` で coerce して修正。console error は解消を実測。

## 公開面の整合

- `docs/verification/2026-12-09-v030/RELEASE-NOTES.md` の「バージョン対応」は前回 freeze `b4fa295` を指す。本統合で mockup 内容が変わったため、freeze 確定時に本記録と合わせて SHA を更新する(下記「境界」)。
- README の画像出典は variant=current の実レンダリングを指し、今回の差分は局所のため掲載画像の再生成は freeze 確定時に判断する。

## 検証コマンド(再現)

```bash
bun scripts/quality/foundation-contract.mts   # 37/37
bun scripts/quality/modules-contract.mts      # 21/21
bun scripts/quality/panels-contract.mts       # 12/12
bun scripts/quality/geometry-check.mts        # 全 variant/stage PASS
bun scripts/quality/geometry-negative.mts     # 15/15
mise run check                                # vendored skills PASS
```

## 境界

freeze 宣言・テーマ/topology 最終採用・visualAcceptance・`release→main`・GitHub Release/tag は全て所有者の明示承認まで実施しない。本記録は M06 の統合・受入証跡であり、受入の宣言ではない。

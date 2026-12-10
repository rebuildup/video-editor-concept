# STRATA v0.3.0 B06 — 是正統合・造形比較・最終候補の公開面更新の検証記録

Issue #438(親 #432、Refs #418 #433〜#437)の統合証跡。B01〜B05 の正本・検査・実装の整合、パラメータ実寸比較と全 current surface の造形・theme・topology の個別評価、負例の意味保存、README/release notes/manifest の更新を記録する。freeze 宣言・release→main・GitHub Release は全て所有者承認待ちで、本記録はそれらを実施しない。

## MF-01〜12 → ticket・証跡対応

| MF | 是正 | 統合証跡 |
| --- | --- | --- |
| MF-01 型 schema/既定値 | B01(#433/#439): native def/inst、明示 ID、未知型拒否、legacy adapter を比較履歴へ隔離 | foundation-contract B01.* + model.js/params.js 現行経路 |
| MF-02 同名・identity | B01: owner/group/prop の明示 id、rename/reorder 不変、display 名 slug を廃止 | foundation-contract + channels id 経路 |
| MF-03 editor/parse 単一経路 | B02(#434/#440): strict schema + unified commit parser。B03: `.pv-e` 統一 NumberField | foundation-contract B02.*/B03.* |
| MF-04 anchor/clip/造形 | B03(#435/#441): vec `.pv-e[data-ax]`、link slot 前置、tabular-nums。実寸比較 shots/(B03,B06) | foundation-contract MF-04.*(6 条件 maxSpread=0/clip=0)、geometry-check/negative |
| MF-05 同期/commit 状態 | B02 ratio/match 区別、B03 setLinked。1 操作→全投影一致 | foundation-contract B02.link-*/B03.link-* |
| MF-06 独立 module 追加 | B04(#436/#442): builtins/camera/blur を features/*.js へ、wave-wrap challenge で全投影実測 | modules-contract B04.* 14 check |
| MF-07 特殊 editor/局所 fallback | B04: editor id 衝突は module 全体拒否、未知 editor は標準 cell + diagnostic | modules-contract MF-07.*/B04.no-partial-register |
| MF-08 panel 再配置/複数 instance | B05(#437/#443): current 4 stage + catalog を compose 経路へ、viewer zoom view-local | panels-contract MF-08.*/B05.* |
| MF-09 command 投影 | B04 以前からの registry 経路を維持、modules-contract MF-09.* で menu/keyboard 一致を実測 | modules-contract MF-09.* |
| MF-10 独立 theme | B05: theme=paper を同一 spec で差替、構造・操作不変 | panels-contract MF-10.*、B06 theme 実画像 |
| MF-11 全 consumer 移行・旧経路撤去 | B01〜B05 で app/system の全 consumer を registry/channel-id/panel spec へ移行。`STRATA_MODULES.register` は app.html にゼロ、stage 関数 closure 撤去 | B04.host-no-defs、B05 inventory、grep で旧経路 0 件 |
| MF-12 正負例・freeze 比較 | 負例: B02 strict parser(旧実装が受理した `12abc3`/`1.2.3`/NaN/不正 unit/成分不足/未知 choice/readonly commit を拒否)、B04 no-partial-register、geometry-negative 15/15(意味保存)。freeze: M06 の 25 面比較は旧経路時点の記録として保持、B03/B05 の造形差分は B03/B06 shots で個別評価 | 各 contract + docs/verification/*/ |

## MS-01〜05 → 状態

| MS | 状態 | 根拠 |
| --- | --- | --- |
| MS-01 MF 証跡対応・FR/SC 非縮小 |達成(記録上)| 上表 + FR/SC/FC ledger は M06-ACCEPTANCE のものを変更なく保持。visual-control-redesign spec/acceptance は不変 |
| MS-02 独立追加 challenge |達成| B04 effect.wave-wrap: module file + fixture のみで inspector/timeline/graph/catalog、generic code 無変更(modules-contract B04.*) |
| MS-03 数値表示と意味整列 |達成(実測)| MF-04 anchor ≤1px・clip 0 を 6 条件で実測。B03 実寸 shots + B06 param shots |
| MS-04 複数 topology/instance・theme・command |達成(実測)| B05: 4 stage spec、dock/canvas shell、2 viewer instance(zoom 独立/time・selection 共有)、theme=paper、wsdrop/wsswap/wsaux。command 投影は MF-09.* |
| MS-05 移行・旧経路撤去・造形刷新と受入の区別 |実装達成 / 受入 PENDING | 全 consumer 移行・旧経路撤去は完了。造形刷新の所有者受入・freeze 宣言は未実施 — PENDING を維持し本記録で代替しない |

## 造形・theme・topology の個別評価(shots/ + manifest.json)

- **パラメータ実寸**: `param-transform.png`(vec `.pv-e` + link slot + tabular-nums)、`param-effects.png`(module 生成行 + angle-dial)。B03 の before/after shots と併せて評価
- **current surface**: `stage-{composite,animate,finish,review}.png` — 4 stage 全てが panel spec 経路の生成物
- **theme**: `theme-paper-composite.png` — 同一 fixture の role token 差替。構造・操作不変は panels-contract MF-10.* が実測
- **topology**: `topology-dockwin-composite.png`(同一 spec を dockwin shell で)、`topology-workspace-dock.png` + `multiviewer-zoom.png`(shell 交換 + 複数 viewer instance の実操作)
- **README media**: `docs/media/*.png` 8 点を現行 mockups から再生成(B01〜B05 の造形差分を反映)

## 負例の対応

| 負例 | 旧実装の誤受理 | 現行の拒否 |
| --- | --- | --- |
| `12abc3` / `1.2.3` 等の非数値文字列 | parseScalar が除去+parseFloat で受理 | B02 strict parser が reject、状態不変(foundation-contract) |
| NaN/Infinity/範囲外 default/未知 choice/成分不足 | validateParamDef の NaN 抜け | B01/B02 schema 検証で module/def 拒否 |
| readonly/非 editable への commit | commitChannel に guard なし | B02 commit guard で reject |
| 不正 params・重複 editor の module | 部分登録の余地 | B04 validate が module 全体を拒否、他 module 無影響 |
| geometry 負例 15 件 | — | geometry-negative 15/15 が期待 rule ID で reject(意味保存) |

## 公開面の更新

- `docs/media/*.png` — README 掲載画像を現行モックアップから再生成(capture-readme.mts)
- `docs/verification/2026-12-09-v030/RELEASE-NOTES.md` — modular foundation(B01〜B06)の項を追加
- `docs/verification/2026-12-10-v030-b06/manifest.json` — 本証跡の再現 manifest

## 残課題・境界(全て所有者判断)

- **freeze 宣言・visualAcceptance**: 未実施。B03/B05 の造形差分は実画像として提示済みだが、所有者の実画像レビューと freeze 宣言は別工程
- **theme/topology 最終採用**: paper theme・canvas topology は暫定採用のまま。所有者受入待ち
- **release→main・GitHub Release/tag**: 未承認のまま維持
- **独立レビューと所有者受入の区別**: 本記録は agent 側の統合証跡であり、所有者本人の受入を構成しない

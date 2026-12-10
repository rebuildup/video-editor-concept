# STRATA v0.3.0 B04 — built-in module の独立ファイル化と add-only challenge の検証記録

Issue #436(親 #432、Refs #418 #433)の証跡。app.html 内にあった built-in registry(id/kind/capabilities)と layer.camera / effect.directional-blur の定義を `mockups/features/` の独立 module ファイルへ移し、host は script 読み込みと fixture からの module id 参照だけを行う構成へ変更した。add-only challenge(effect.wave-wrap)は app.html に一切登録されず、module ファイル + fixture のみで Inspector / Timeline / Graph / catalog の全投影へ到達することを contract で実測した。

## Scope 対応

| 要求 | 実施 |
| --- | --- |
| built-in registry と camera/blur 定義を独立 feature module ファイルへ移動。host は登録/組立のみ | `mockups/features/builtins.js`(9 layer/effect の id/kind/capabilities)、`layer.camera.js`、`effect.directional-blur.js`(angle-dial editor 含む)を新設。app.html は `<script src>` 3 行と「定義を持たない」旨の comment のみ残し、`STRATA_MODULES.register` 呼び出しはゼロに |
| 別ファイルの未登録 effect/layer を module/登録/fixture のみで追加する再現可能 challenge | `mockups/features/effect.wave-wrap.js` を challenge module として用意し、**app.html / system.html のどちらの script 列にも含めない**。modules-contract が実行時に file を注入し、fixture(layer.fx[].module)だけで build → 全投影を検証 |
| Inspector/適用可能な Timeline/Graph/catalog を実描画・操作・同一 ID 検証 | B04.challenge-* 7 check: STRATA_ROWS 実描画 + document-level interact binding での実 commit、tlBuildRows の group/prop row、animatedChannels の graph target、def/channel id の一致、system.html 側 STRATA_ROWS catalog 描画 |
| modules.js: 重複 editor/不正 params を部分登録せず局所診断 | `validate()` が params の構造(group id / props array / prop 安定 id / def object)を登録前に検証し、editor id 衝突を `editors` map 走査で検出。いずれも errors に積んで register 全体を拒否 — 部分登録なし、他 module へ影響なし(B04.no-partial-register) |
| modules-contract を追加差分・全投影の動作検証へ更新 | B04.* 14 check を追加(file 存在 / host 純度 / no-partial-register / challenge register・build・inspector-op・timeline・graph・ids / catalog-render) |
| 削除/交換で他機能を変更しない | builtins.js は旧 inline loop と同一の id/kind/capabilities を同順で登録。camera/blur の params 定義は旧 inline block と同一内容を file へ移動。全既存 contract が無変更で PASS |

## 変更ファイル

- `mockups/features/builtins.js` — 新規。built-in 9 module の id/kind/capabilities 登録
- `mockups/features/layer.camera.js` — 新規。Camera group(zoom percent / aperture choice)
- `mockups/features/effect.directional-blur.js` — 新規。Angle(angle-dial editor)/Blur Length
- `mockups/features/effect.wave-wrap.js` — 新規。add-only challenge module(app 未読込)
- `mockups/app.html` — inline 登録 block(~50 行)を削除し feature script 3 本を追加。fixture・consumer コードは不変
- `mockups/foundation/model.js` — module 由来 group が `open` を保持するよう 1 行修正(timeline prop row が module group で潰れないように)
- `mockups/foundation/modules.js` — `validate()` に params 構造検証と editor id 衝突検出を追加
- `scripts/quality/modules-contract.mts` — B04.* 14 check 追加、challenge 用 fixture/注入/全投影検証

## 依存グラフ

```
app.html ──script──▶ foundation/modules.js   (STRATA_MODULES registry)
                 ──▶ foundation/model.js     (STRATA_MODEL.build → moduleGroups)
                 ──▶ foundation/{params,channels,rows,interact}.js
                 ──▶ features/builtins.js    (layer.*/effect.gaussian-blur caps)
                 ──▶ features/layer.camera.js
                 ──▶ features/effect.directional-blur.js (STRATA_EDITORS.angleDial)

fixture(layer.module / layer.fx[].module) ──▶ STRATA_MODULES.get(id)
        └──▶ moduleGroups ──▶ registerGroup/Def ──▶ STRATA_CHANNELS
              └──▶ STRATA_ROWS / tlBuildRows / animatedChannels / catalog
```

challenge 追加差分は `features/effect.wave-wrap.js` + fixture のみ — host・foundation・他 module への変更ゼロ。削除・交換しても builtins/camera/blur の登録・描画・contract に影響しないことを no-partial-register と全既存 check の PASS で確認。

## 生成 UI / 操作の証跡

- `shots/app-camera-module.png` — app inspector に Camera module group(zoom/aperture)が標準 row で描画
- `shots/app-directional-blur.png` — Footage layer の Directional Blur section。angle-dial editor cell を含む
- `shots/challenge-wave-wrap-inspector.png` — 注入した wave-wrap module が STRATA_ROWS 標準経路で描画した Amplitude/Wavelength/Phase row
- 操作証跡は contract が実測: `.pv-e` への Enter commit → `commitChannel` → `inst.value=33`、link/choice 等の既存操作は MF-06/07/09 check で回帰確認

## Gate 結果

| gate | 結果 |
| --- | --- |
| modules-contract | 34/34 PASS(B04.* 14 check 含む) |
| foundation-contract | 52/52 PASS |
| panels-contract | 12/12 PASS |
| geometry-check | 全 variant/stage PASS |
| geometry-negative | 15/15 拒否 |
| `mise run check` | PASS |

## 残課題・境界

- system.html は module registry を持たないため catalog specimen は従来どおり fixture 駆動。challenge の catalog 投影は contract が modules.js + module file を注入して検証(画面への常設追加は要求外)
- module file の動的 load/コード分割・versioning は mockup 範囲外
- visualAcceptance・freeze 宣言は引き続き所有者承認待ち

# STRATA v0.3.0 — Modular Foundation & Control Redesign

v0.2.0 の公開面を土台に、標準契約・独立機能基盤、パラメータ操作と情報配置を改善したリリース。視覚言語・制作空間の抜本的刷新は次期開発へ引き継ぐ。**動作する編集ソフトウェアではなく、画面はすべて静的モックアップです。**

## 主な変更

- **採用情報アーキテクチャ** — `variant=current` を既定面とし、canvas shell(平面/canvas 型 topology、ADR-0008 で暫定採用)の上に採用情報契約を実装。`?variant=canvas` / `?variant=dockwin` は topology 評価用に隔離保持
- **テーマ再構成** — 色相固定を廃止し、無彩色主体・機能色限定の role ベース配色へ。3 候補を同一 fixture で比較し暫定採用(`docs/verification/2026-12-05-v030-t05/R01-THEME.md`、所有者受入待ち)
- **Inspector 数値契約** — 単位・link・keyframe・同期の有無で数値の基準点が動かない semantic slot 構造。値の完全表示と numeric-only 整列を両立(R03c/R03d)。`value-clip` / `prop-anchor` / `value-affordance` 等の機械検出つき
- **PROJECT 行** — 分類 rail を廃止し単一行の name/kind/duration 構成へ。長名は Range 実測で見切れゼロ、全文は title / Item Info で到達可能
- **Timeline head / footer** — 採用 head は identity + vis/solo/lock のみ(208px)、低頻度操作は既定で DOM から除去し optional toggle で復帰。footer/status の説明 parameter 常設を廃止
- **時間表示** — 目盛は zoom 適応の短縮表記、精密 timecode は viewer の編集可能フィールドに集約し `nav({t})` で URL・playhead・statusbar と同期
- **Finish scopes** — 4 scope を同一横帯に配置(R08)。canvas/dockwin 両 shell で検証
- **検出契約** — `scripts/quality/geometry-check.mts` に selection-surface / class-rail / project-duration / project-name-fit / prop-anchor / value-affordance / value-clip / scope-layout / ruler-label / tl-scroll-fade / shell-layout 等を追加。負例 fixture は 16 件、全て期待 rule ID で reject
- **公開面** — README 掲載画像を現行モックアップから再生成、v0.3.0 の release notes / release-candidate 記録を整備
- **標準基盤の実利用側移行(#432 B01〜B06)** — ParamDef/instance/channel の native 型契約を正本化し、strict schema + 単一 commit parser・統一 NumberField(`.pv-e`)+ link slot・実寸 anchor/clip 契約を実装。built-in module を `mockups/features/` の独立ファイルへ移し add-only challenge(module+fixture のみ)で全投影を実証。current 全 stage と catalog を panel descriptor/shell/spec の `compose()` 経路へ移行し、viewer zoom を instance-local 化。証跡は `docs/verification/2026-12-10-v030-b0{3,4,5,6}/` を参照
- **再レビュー契約の是正(#432 B04a/B05a/B05b/B03a/B03b)** — `476e9e3`/`a7098c0` 再レビュー指摘を修正。def/既定値/capability の所有を `capability.transform` module + fixture carrier へ完全移管(B04a)。shell の layout 契約を `body.shell-<id>` + `shell-layout` rule/負例で保証し、workspace/dockwin の配置崩壊を解消(B05a)。採用 surface を `ADOPTED_IA` で registry 経路に統一し、variant 間の param ID/値一致と旧リテラル経路の履歴 variant 隔離を DOM 比較で実測(B05b)。link toggle を値クラスタ先頭の予約 slot へ移し 11px glyph/16×16 hit region/単一値面へ再構成、役割別状態を role class のみで成立させた(B03a)。同期を編集連動と評価依存に分離し、link 切替が値・表示・既存曲線を変更しないことを実クリック前後の原寸 crop と局所 contract で実測(B03b)。証跡は `docs/verification/2026-12-11-v030-rereview/` と `docs/verification/2026-12-11-v030-b03b/` を参照

## 公開物

- `README.md` — 作品紹介と閲覧手順(画像は v0.3.0 候補の実レンダリング)
- `mockups/` — 画面モックアップ(app.html の Composite / Animate / Finish / Review、コンポーネントカタログ system.html、入口ページ index.html)
- `docs/concept/visual-control-redesign/` — v0.3.0 要求正本(spec / acceptance / interaction-model / workspace-information / future-concepts)
- `docs/concept/modular-foundation/` — 標準契約・独立機能基盤の要求正本(spec / contracts / acceptance / audit / plan)
- `docs/adr/` — ADR-0001〜0009(採用契約は ADR-0008、基盤再構成は ADR-0009)
- `docs/verification/` — T05 証跡・T06 coverage ledger・T08 before/after 証跡・本 release 記録

## 閲覧方法

v0.2.0 と同じ。リポジトリを clone し、ルートで静的サーバーを起動して `/mockups/` を開く。

```bash
python3 -m http.server 8000
# http://localhost:8000/mockups/
```

採用面は `mockups/app.html`(既定 `variant=current`)。topology 比較は `?variant=canvas` / `?variant=dockwin`。

## 検証

```bash
mise install && bun install
mise run check                              # vendored skills 契約
bun run check:geometry                      # 全 variant・全 stage の構造契約
bun scripts/quality/geometry-negative.mts   # 16 負例が期待 rule ID で reject
```

## 既知の制限・今後の開発

- **テーマは暫定** — 無彩色 role 構成は暫定採用。`R01-THEME.md` の候補比較に対する恒久採用は未決
- **topology は暫定** — canvas を暫定採用、dockwin は fallback 保持。視覚言語は v0.2.0 の slate に近いとの評価があり、FR-01/FR-09・SC-05 は所有者未受入
- **視覚的な既知制限** — `?pinfo=1` の詳細 metadata に clipping、optional(`tlops`)layer 名の省略表示。全文は Item Info / pselect card / title tooltip で到達可能であることを確認済みだが、次期改善対象として保持する
- **公開範囲** — 今回の基盤・操作改善版の公開は所有者承認済み。全視覚要求の達成とはみなさず、未達部分は [#451](https://github.com/rebuildup/video-editor-concept/issues/451)、Folder Tabs は [#409](https://github.com/rebuildup/video-editor-concept/issues/409) に継続。FC-01〜13 は未決のまま保持。
- **アニメーション編集** — animated axis の commit は instance 値を更新するが評価では既存 curve を優先する。実編集 engine は対象外。

## バージョン対応

この候補は release line `release-0-3-0` の B06(#438)merge commit と、その後の再レビュー契約(B04a/B05a/B05b/B03a/B03b)是正 merge を指す。公開契約の正本は `docs/adr/ADR-0008.md`・`docs/adr/ADR-0009.md`、基盤の要求正本は `docs/concept/modular-foundation/spec.md`、品質契約は `docs/concept/design-system.md` §5.8 系および `docs/concept/visual-control-redesign/acceptance.md`、検証記録は `docs/verification/2026-12-09-v030/RELEASE-CANDIDATE.md`、`docs/verification/2026-12-11-v030-rereview/`、`docs/verification/2026-12-11-v030-b03b/`、`docs/verification/2026-12-11-v030-final/` を参照。2026-12-11 に所有者が今回の公開を承認した。公開実績は #402 に記録する。

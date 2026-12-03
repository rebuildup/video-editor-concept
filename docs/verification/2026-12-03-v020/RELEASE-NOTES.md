# STRATA v0.2.0 — Anti-Slop 品質契約と公開面の現行化

v0.1.0 の公開面を維持したまま、全画面・全共通部品の視覚品質を底上げしたリリース候補。**動作する編集ソフトウェアではなく、画面はすべて静的モックアップです。** 機能・情報設計の変更はありません。

## 主な変更

- **品質契約の正本化** — `docs/concept/design-system.md` §5.8 / §5.8.1: 装飾枠・構造線の禁止条件、PropertyRow 全任意要素の固定 slot 規則、走査文字の階層、記号の接地、選択の単一手段、catalog 小見出し、hero headline の規則を追加
- **構造修正** — timeline の選択表現を accent border のみに統一、index sidebar の区切りを余白+小見出しへ、catalog に `cols-2`/`plates`/小見出し、title card を field-guide 図版へ再構成、読み取り文字の ink 階層を修正
- **検出系** — `scripts/quality/geometry-check.mts` に `decorative-lines` / `decorative-frames` / `optional-geometry` / `pv-read` / `value-chrome` を追加し catalog stage を検査対象化。欠陥注入で 201 violations を検出することを確認
- **独立視覚レビュー** — v0.1.0 全実画像と改善後画像を独立 reviewer で反復評価(r5–r14)。残存指摘は欠陥/意図的設計に分類して `RELEASE-CANDIDATE.md` に記録
- **公開面** — README 掲載画像 10 枚を現行モックアップから再生成し、全景リンクを更新
- **Skill 基盤** — aude-skills v0.15.3 適用、project-local `ui-slop-review` skill を整備

## 公開物

- `README.md` — 作品紹介と閲覧手順(画像は v0.2.0 候補の実レンダリング)
- `mockups/` — 画面モックアップ(app.html の Composite / Animate / Finish / Review、コンポーネントカタログ system.html、入口ページ index.html)
- `docs/concept/` — コンセプト・機能定義・情報設計・デザインシステム(§5.8 追加)
- `docs/adr/` — ADR-0001〜0007
- `docs/verification/2026-12-03-v020/` — before/after・座標実測・欠陥注入・レビュー判定・release-candidate 記録

## 閲覧方法

v0.1.0 と同じ。リポジトリを clone し、ルートで静的サーバーを起動して `/mockups/` を開く。

```bash
python3 -m http.server 8000
# http://localhost:8000/mockups/
```

## 検証

```bash
mise install && bun install
mise run check          # vendored skills 契約
bun run check:geometry  # 全 16 stage の構造契約(座標実測)
```

## バージョン対応

このタグは release line `release-0-2-0` の確定 commit を指す。公開契約の正本は `docs/adr/ADR-0006.md`、品質契約は `docs/concept/design-system.md` §5.8、検証記録は `docs/verification/2026-12-03-v020/RELEASE-CANDIDATE.md` を参照。
